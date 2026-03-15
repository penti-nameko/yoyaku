"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function AdminPage() {
  const { shopId } = useParams();
  const [seats, setSeats] = useState([]);
  const [waitList, setWaitList] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingSeat, setEditingSeat] = useState(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // 1. データ取得（ログインチェックなしで即時実行）
  useEffect(() => {
    fetchData();
    const timer = setInterval(() => { if (!isEditMode) fetchData(); }, 5000);
    return () => clearInterval(timer);
  }, [shopId, isEditMode]);

  const fetchData = async () => {
    try {
      const [sRes, wRes] = await Promise.all([
        fetch(`/api/seats?shopId=${shopId}`),
        fetch(`/api/waiting?shopId=${shopId}`)
      ]);
      const sData = await sRes.json();
      const wData = await wRes.json();
      setSeats(Array.isArray(sData) ? sData : []);
      setWaitList(Array.isArray(wData) ? wData.filter(w => w.status === 'WAITING') : []);
    } catch (e) { console.error("データ取得失敗"); }
  };

  // 2. レイアウト保存（重複エラー回避のためIDを整理）
  const saveLayout = async () => {
    // 新規作成された席（new-で始まるID）をPrismaが受け入れられる形式にする
    const seatsToSave = seats.map(s => {
      const { ...rest } = s;
      if (s.id.startsWith('new-')) {
        const { id, ...newSeat } = s; // 新規席はIDを除去して送信（DB側で生成）
        return newSeat;
      }
      return rest;
    });

    try {
      const res = await fetch('/api/seats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId, seats: seatsToSave }),
      });
      if (res.ok) {
        setIsEditMode(false);
        alert("配置を保存しました");
        fetchData(); // 最新の状態を再取得
      } else {
        const err = await res.json();
        alert("保存エラー: " + (err.message || "重複する座席名がある可能性があります"));
      }
    } catch (e) {
      alert("通信エラーが発生しました");
    }
  };

  // 3. ドラッグ移動
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if (!isEditMode) return;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const onMouseMove = (me: MouseEvent) => {
      setSeats(prev => prev.map(s => s.id === id ? { 
        ...s, x: me.clientX - rect.left - 35, y: me.clientY - rect.top - 25 
      } : s));
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  // 4. 座席アクション（クリックで編集モーダルを起動）
  const handleSeatAction = async (seatId: string) => {
    if (isEditMode) {
      const target = seats.find(s => s.id === seatId);
      if (target) {
        setEditingSeat({ ...target }); // 編集用ステートにコピーをセット
      }
      return;
    }

    // 通常モードの案内ロジック
    const currentSeats = [...seats];
    const target = currentSeats.find(s => s.id === seatId);
    if (!target) return;

    let matchedGuest = null;
    let seatsToOccupy = [seatId];

    if (target.status === 'AVAILABLE') {
      target.status = 'OCCUPIED';
    } else if (target.status === 'OCCUPIED') {
      target.status = 'CLEANING';
    } else if (target.status === 'CLEANING') {
      const next = waitList.find(w => w.prefType === 'ANY' || w.prefType === target.type);
      if (next) {
        if (target.type === 'COUNTER') {
          const neighbors = currentSeats
            .filter(s => s.type === 'COUNTER' && (s.status === 'AVAILABLE' || s.id === seatId))
            .sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x));

          if (neighbors.length >= next.partySize) {
            matchedGuest = next;
            seatsToOccupy = neighbors.slice(0, next.partySize).map(s => s.id);
          } else {
            alert(`カウンター席が不足しています（${next.partySize}名分必要）`);
            target.status = 'AVAILABLE';
          }
        } else {
          matchedGuest = next;
        }
      } else {
        target.status = 'AVAILABLE';
      }
    }

    if (matchedGuest) {
      seatsToOccupy.forEach(id => {
        const idx = currentSeats.findIndex(s => s.id === id);
        currentSeats[idx].status = 'OCCUPIED';
      });
      await fetch('/api/waiting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: matchedGuest.id, status: 'COMPLETED' })
      });
      setWaitList(prev => prev.filter(w => w.id !== matchedGuest.id));
    }
    setSeats(currentSeats);
    await fetch('/api/seats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId, seats: currentSeats })
    });
  };

  return (
    <main className="min-h-screen bg-[#f4f7f6] p-6 font-sans">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">店舗管理: {shopId}</h2>
        <div className="flex gap-3">
          {isEditMode && (
            <button 
              onClick={() => setSeats([...seats, { id: `new-${Date.now()}`, code: '新席', x: 50, y: 50, status: 'AVAILABLE', type: 'TABLE' }])}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold"
            >
              ＋ 座席を追加
            </button>
          )}
          <button 
            onClick={() => isEditMode ? saveLayout() : setIsEditMode(true)} 
            className={`px-6 py-2 rounded-lg font-bold text-white ${isEditMode ? 'bg-orange-600' : 'bg-gray-800'}`}
          >
            {isEditMode ? '💾 配置を保存' : '⚙️ レイアウト編集'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[320px_1fr] gap-6">
        {/* 待機リスト */}
        <div className="bg-white p-5 rounded-3xl shadow-sm h-[650px] flex flex-col">
          <h3 className="font-bold border-b pb-3 mb-4 text-lg">待機中 ({waitList.length}組)</h3>
          <div className="overflow-y-auto flex-1">
            {waitList.map((w, i) => (
              <div key={w.id} className="flex justify-between items-center py-3 border-b border-gray-50">
                <div>
                  <div className="font-bold">{i+1}. {w.name}様</div>
                  <div className="text-xs text-gray-500">{w.partySize}名 / {w.prefType}</div>
                </div>
                <button onClick={() => {
                  if(confirm("取り消しますか？")) {
                    fetch('/api/waiting', { method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id: w.id, status: 'CANCELLED'}) }).then(fetchData);
                  }
                }} className="bg-red-50 text-red-600 px-3 py-1 rounded-md text-xs font-bold">取消</button>
              </div>
            ))}
          </div>
        </div>

        {/* 座席マップ */}
        <div ref={mapRef} className="relative h-[650px] bg-slate-300 rounded-[30px] border-[12px] border-white shadow-inner overflow-hidden">
          {seats.map(s => (
            <div 
              key={s.id} 
              onMouseDown={(e) => handleMouseDown(e, s.id)} 
              onClick={() => handleSeatAction(s.id)} 
              style={{ left: s.x, top: s.y }}
              className={`absolute w-[75px] h-[55px] rounded-xl flex flex-col items-center justify-center cursor-pointer select-none transition-all border-4
                ${isEditMode ? 'border-dashed border-orange-500' : s.type === 'TABLE' ? 'border-blue-500' : 'border-emerald-500'}
                ${s.status === 'OCCUPIED' ? 'bg-red-100' : s.status === 'CLEANING' ? 'bg-yellow-100' : 'bg-white'}
              `}
            >
              <span className="font-bold text-sm">{s.code}</span>
              <span className="text-[9px] opacity-60 uppercase">{s.type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 詳細設定モーダル */}
      {editingSeat && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-[25px] w-[350px] shadow-2xl">
            <h3 className="text-xl font-bold mb-6 text-center">座席設定</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400">座席ラベル</label>
                <input 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  value={editingSeat.code} 
                  onChange={e => setEditingSeat({...editingSeat, code: e.target.value})} 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400">座席タイプ</label>
                <select 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  value={editingSeat.type} 
                  onChange={e => setEditingSeat({...editingSeat, type: e.target.value})}
                >
                  <option value="TABLE">テーブル</option>
                  <option value="COUNTER">カウンター</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button 
                className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold"
                onClick={() => {
                  setSeats(seats.map(s => s.id === editingSeat.id ? editingSeat : s));
                  setEditingSeat(null);
                }}
              >
                適用
              </button>
              <button 
                className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl font-bold"
                onClick={() => {
                  setSeats(seats.filter(s => s.id !== editingSeat.id));
                  setEditingSeat(null);
                }}
              >
                削除
              </button>
            </div>
            <button className="w-full mt-4 text-gray-400 font-bold text-sm" onClick={() => setEditingSeat(null)}>キャンセル</button>
          </div>
        </div>
      )}
    </main>
  );
}
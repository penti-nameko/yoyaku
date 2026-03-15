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

  // 1. データ取得（5秒おきに自動更新）
  useEffect(() => {
    if (sessionStorage.getItem(`isAdmin_${shopId}`) !== "true") router.push(`/admin/${shopId}/login`);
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
      // ステータスが WAITING（待機中）の人だけを表示
      setWaitList(Array.isArray(wData) ? wData.filter(w => w.status === 'WAITING') : []);
    } catch (e) { console.error("データ取得失敗"); }
  };

  // 2. レイアウト保存
  const saveLayout = async () => {
    const res = await fetch('/api/seats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId, seats }),
    });
    if (res.ok) {
      setIsEditMode(false);
      alert("配置を保存しました");
    }
  };

  // 3. ドラッグ移動ロジック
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

  // 4. 座席アクション（案内・清掃・空席切り替え）
  const handleSeatAction = async (seatId: string) => {
    if (isEditMode) {
      setEditingSeat({ ...seats.find(s => s.id === seatId) });
      return;
    }

    const currentSeats = [...seats];
    const target = currentSeats.find(s => s.id === seatId);
    let matchedGuest = null;
    let seatsToOccupy = [seatId];

    if (target.status === 'AVAILABLE') {
      target.status = 'OCCUPIED';
    } else if (target.status === 'OCCUPIED') {
      target.status = 'CLEANING';
    } else if (target.status === 'CLEANING') {
      // 案内候補を探す (ANY もしくは 席種一致)
      const next = waitList.find(w => w.prefType === 'ANY' || w.prefType === target.type);
      
      if (next) {
        if (target.type === 'COUNTER') {
          // カウンターの場合、人数分の連続した空きを確保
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

    // 案内が確定した場合、ステータスを更新してリストから削除
if (matchedGuest) {
      seatsToOccupy.forEach(id => {
        const idx = currentSeats.findIndex(s => s.id === id);
        currentSeats[idx].status = 'OCCUPIED';
      });

      // 1. サーバーへ更新を通知
      await fetch('/api/waiting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: matchedGuest.id, status: 'COMPLETED' })
      });

      // 2. ★ここを追加！フロントエンドのリストから即座に対象者を消す
      setWaitList(prev => prev.filter(w => w.id !== matchedGuest.id));

      alert(`【案内】${matchedGuest.name}様 (${matchedGuest.partySize}名) をご案内しました`);
    }
    setSeats(currentSeats);
    await fetch('/api/seats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId, seats: currentSeats })
    });
    fetchData(); // リストを即座に更新
  };

  return (
    <main style={{ padding: '20px', backgroundColor: '#f4f7f6', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      {/* ヘッダーエリア */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
        <h2>店舗管理: {shopId}</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isEditMode && (
            <button 
              onClick={() => setSeats([...seats, { id: `new-${Date.now()}`, code: '新席', x: 50, y: 50, status: 'AVAILABLE', type: 'TABLE' }])}
              style={{ padding: '10px 15px', background: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ＋ 座席を追加
            </button>
          )}
          <button 
            onClick={() => isEditMode ? saveLayout() : setIsEditMode(true)} 
            style={{ padding: '10px 20px', background: isEditMode ? '#ea580c' : '#333', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {isEditMode ? '💾 配置を保存' : '⚙️ レイアウト編集'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px' }}>
        {/* 左側：待機リスト */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>待機中 ({waitList.length}組)</h3>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {waitList.map((w, i) => (
              <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f9fafb', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{i+1}. {w.name}様</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{w.partySize}名 / {w.prefType === 'ANY' ? '指定なし' : w.prefType === 'TABLE' ? 'テーブル' : 'カウンター'}</div>
                </div>
                <button onClick={() => {
                  if(confirm("この予約を取り消しますか？")) {
                    fetch('/api/waiting', { method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id: w.id, status: 'CANCELLED'}) }).then(fetchData);
                  }
                }} style={{ color: '#dc2626', border: 'none', background: '#fee2e2', padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer' }}>取消</button>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：座席マップ */}
        <div ref={mapRef} style={{ position: 'relative', height: '650px', background: '#cbd5e1', borderRadius: '30px', border: '12px solid white', overflow: 'hidden', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.1)' }}>
          {seats.map(s => (
            <div 
              key={s.id} 
              onMouseDown={(e) => handleMouseDown(e, s.id)} 
              onClick={() => handleSeatAction(s.id)} 
              style={{
                position: 'absolute', left: s.x, top: s.y, width: '75px', height: '55px',
                background: s.status === 'OCCUPIED' ? '#fecaca' : s.status === 'CLEANING' ? '#fef08a' : 'white',
                border: isEditMode ? '2px dashed #ea580c' : `3px solid ${s.type === 'TABLE' ? '#3b82f6' : '#10b981'}`,
                borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', userSelect: 'none',
                boxShadow: s.status === 'AVAILABLE' ? '0 4px 6px rgba(0,0,0,0.05)' : 'none', transition: 'background 0.2s'
              }}
            >
              <span style={{fontWeight:'bold', fontSize:'14px'}}>{s.code}</span>
              <span style={{fontSize:'9px', opacity: 0.7}}>{s.type === 'TABLE' ? 'テーブル' : 'カウンター'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 詳細設定モーダル */}
      {editingSeat && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '25px', width: '320px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <h3 style={{marginTop: 0, textAlign: 'center'}}>座席設定</h3>
            <label style={{fontSize: '12px', color: '#666'}}>座席ラベル</label>
            <input style={{width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box'}} value={editingSeat.code} onChange={e => setEditingSeat({...editingSeat, code: e.target.value})} />
            
            <label style={{fontSize: '12px', color: '#666'}}>座席タイプ</label>
            <select style={{width: '100%', padding: '12px', marginBottom: '25px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: 'white'}} value={editingSeat.type} onChange={e => setEditingSeat({...editingSeat, type: e.target.value})}>
              <option value="TABLE">テーブル</option>
              <option value="COUNTER">カウンター</option>
            </select>
            
            <div style={{display: 'flex', gap: '10px'}}>
              <button style={{flex: 1, padding: '12px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer'}} onClick={() => { setSeats(seats.map(s => s.id === editingSeat.id ? editingSeat : s)); setEditingSeat(null); }}>適用</button>
              <button style={{flex: 1, padding: '12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer'}} onClick={() => { setSeats(seats.filter(s => s.id !== editingSeat.id)); setEditingSeat(null); }}>削除</button>
            </div>
            <button style={{width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#999', cursor: 'pointer'}} onClick={() => setEditingSeat(null)}>キャンセル</button>
          </div>
        </div>
      )}
    </main>
  );
}
"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const [seats, setSeats] = useState([]);
  const [waitList, setWaitList] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingSeat, setEditingSeat] = useState(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") router.push('/admin/login');
    fetchData();
    const timer = setInterval(() => { if (!isEditMode) fetchData(); }, 5000);
    return () => clearInterval(timer);
  }, [isEditMode, router]);

  const fetchData = async () => {
    try {
      const sRes = await fetch('/api/seats');
      const sData = await sRes.json();
      if (Array.isArray(sData)) setSeats(sData);
      const wRes = await fetch('/api/waiting');
      const wData = await wRes.json();
      if (Array.isArray(wData)) setWaitList(wData);
    } catch (e) { console.error("データ取得失敗"); }
  };

  const saveLayout = async () => {
    try {
      const res = await fetch('/api/seats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seats }),
      });
      if (res.ok) {
        setIsEditMode(false);
        alert('配置を完全に保存しました！');
        fetchData();
      }
    } catch (e) { alert('通信エラー'); }
  };

  const handleSeatAction = async (seatId: string) => {
    if (isEditMode) {
      const target = seats.find(s => s.id === seatId);
      setEditingSeat({ ...target });
      return;
    }

    const currentSeats = [...seats];
    const targetIdx = currentSeats.findIndex(s => s.id === seatId);
    const targetSeat = currentSeats[targetIdx];
    
    let matchedGuest = null;
    let seatsToOccupy = [seatId];

    // 状態遷移: 空席 -> 使用中 -> 清掃中 -> (マッチング)
    if (targetSeat.status === 'AVAILABLE') {
      targetSeat.status = 'OCCUPIED';
    } else if (targetSeat.status === 'OCCUPIED') {
      targetSeat.status = 'CLEANING';
    } else if (targetSeat.status === 'CLEANING') {
      // マッチング候補を探す
      const next = waitList.find(w => 
        w.status === 'WAITING' && (w.prefType === targetSeat.type || w.prefType === 'ANY')
      );

      if (next) {
        if (targetSeat.type === 'COUNTER') {
          // カウンターの場合: 近隣の空きカウンターを人数分探す
          const availableCounters = currentSeats
            .filter(s => s.type === 'COUNTER' && (s.status === 'AVAILABLE' || s.id === seatId))
            .sort((a, b) => {
              // クリックした席からの距離(X軸優先)でソート
              const distA = Math.abs(a.x - targetSeat.x) + Math.abs(a.y - targetSeat.y);
              const distB = Math.abs(b.x - targetSeat.x) + Math.abs(b.y - targetSeat.y);
              return distA - distB;
            });

          if (availableCounters.length >= next.partySize) {
            matchedGuest = next;
            seatsToOccupy = availableCounters.slice(0, next.partySize).map(s => s.id);
          } else {
            // 人数が足りなければ案内せず空席に戻す
            targetSeat.status = 'AVAILABLE';
          }
        } else {
          // テーブルは1つの枠で案内
          matchedGuest = next;
        }
      } else {
        targetSeat.status = 'AVAILABLE';
      }
    }

    // マッチング成功なら対象の席すべてを使用中に
    if (matchedGuest) {
      seatsToOccupy.forEach(id => {
        const idx = currentSeats.findIndex(s => s.id === id);
        currentSeats[idx].status = 'OCCUPIED';
      });
    }

    setSeats(currentSeats);
    
    // DB更新
    await fetch('/api/seats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seats: currentSeats }) });

    if (matchedGuest) {
      await fetch('/api/waiting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: matchedGuest.id }),
      });
      alert(`【案内】${matchedGuest.name} 様 (${matchedGuest.partySize}名) を案内しました。`);
      fetchData();
    }
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if (!isEditMode) return;
    const map = mapRef.current;
    if (!map) return;
    const rect = map.getBoundingClientRect();
    const onMouseMove = (me: MouseEvent) => {
      setSeats(prev => prev.map(s => s.id === id ? { ...s, x: me.clientX - rect.left - 37, y: me.clientY - rect.top - 27 } : s));
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const updateSeatDetail = () => {
    setSeats(seats.map(s => s.id === editingSeat.id ? editingSeat : s));
    setEditingSeat(null);
  };

  return (
    <main style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: 'white', padding: '15px 25px', borderRadius: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 'bold' }}>店舗管理パネル</h1>
            {isEditMode && <span style={{ color: '#ea580c', fontSize: '12px' }}>● 編集中（クリックで詳細設定）</span>}
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {isEditMode && <button onClick={() => setSeats([...seats, { id: `temp-${Date.now()}`, code: '新席', x: 50, y: 50, status: 'AVAILABLE', type: 'COUNTER' }])} style={{ padding: '10px', borderRadius: '10px', background: '#16a34a', color: 'white', border: 'none', cursor: 'pointer' }}>＋席追加</button>}
            <button onClick={() => isEditMode ? saveLayout() : setIsEditMode(true)} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: isEditMode ? '#ea580c' : '#eee', color: isEditMode ? 'white' : '#333', fontWeight: 'bold', cursor: 'pointer' }}>
              {isEditMode ? '💾 配置を保存' : '⚙️ レイアウト編集'}
            </button>
            <button onClick={() => { sessionStorage.clear(); router.push('/'); }} style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#333', color: 'white', cursor: 'pointer' }}>ログアウト</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
          <div style={{ background: 'white', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>待機リスト</h3>
            {waitList.map((w, i) => (
              <div key={w.id} style={{ padding: '10px', background: '#f9fafb', borderRadius: '10px', marginBottom: '8px', borderLeft: `5px solid ${w.prefType === 'TABLE' ? '#3b82f6' : w.prefType === 'COUNTER' ? '#10b981' : '#999'}` }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{i + 1}. {w.name} 様 ({w.partySize}名)</div>
                <div style={{ fontSize: '11px', color: '#666' }}>希望: {w.prefType}</div>
              </div>
            ))}
          </div>

          <div ref={mapRef} style={{ background: '#e5e7eb', borderRadius: '30px', position: 'relative', height: '600px', border: '12px solid white', overflow: 'hidden' }}>
            {seats.map((seat) => (
              <div
                key={seat.id}
                onMouseDown={(e) => handleMouseDown(e, seat.id)}
                onClick={() => handleSeatAction(seat.id)}
                style={{
                  position: 'absolute', left: seat.x, top: seat.y, width: '75px', height: '55px',
                  backgroundColor: seat.status === 'OCCUPIED' ? '#fecaca' : seat.status === 'CLEANING' ? '#fef08a' : 'white',
                  border: isEditMode ? '2px dashed #ea580c' : `3px solid ${seat.type === 'TABLE' ? '#3b82f6' : '#10b981'}`,
                  borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: isEditMode ? 'none' : 'all 0.2s', userSelect: 'none', zIndex: isEditMode ? 10 : 1
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{seat.code}</span>
                <span style={{ fontSize: '9px', color: seat.type === 'TABLE' ? '#3b82f6' : '#10b981' }}>{seat.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {editingSeat && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', width: '300px' }}>
            <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>座席の詳細設定</h3>
            <label style={{ fontSize: '12px' }}>席名</label>
            <input type="text" value={editingSeat.code} onChange={e => setEditingSeat({...editingSeat, code: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ddd' }} />
            <label style={{ fontSize: '12px' }}>タイプ</label>
            <select value={editingSeat.type} onChange={e => setEditingSeat({...editingSeat, type: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
              <option value="TABLE">テーブル</option>
              <option value="COUNTER">カウンター</option>
            </select>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={updateSeatDetail} style={{ flex: 1, padding: '10px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>保存</button>
              <button onClick={() => { setSeats(seats.filter(s => s.id !== editingSeat.id)); setEditingSeat(null); }} style={{ flex: 1, padding: '10px', background: '#eee', color: 'red', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>削除</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
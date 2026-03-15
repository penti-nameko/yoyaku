"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function AdminPage() {
  const { shopId } = useParams();
  const [seats, setSeats] = useState([]);
  const [waitList, setWaitList] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (sessionStorage.getItem(`isAdmin_${shopId}`) !== "true") router.push(`/admin/${shopId}/login`);
    fetchData();
  }, [shopId]);

  const fetchData = async () => {
    const sRes = await fetch(`/api/seats?shopId=${shopId}`);
    const sData = await sRes.json();
    setSeats(Array.isArray(sData) ? sData : []);
    const wRes = await fetch(`/api/waiting?shopId=${shopId}`);
    const wData = await wRes.json();
    setWaitList(Array.isArray(wData) ? wData : []);
  };

  const handleSeatAction = async (seatId) => {
    if (isEditMode) return;
    const currentSeats = [...seats];
    const targetSeat = currentSeats.find(s => s.id === seatId);
    
    let matchedGuest = null;
    if (targetSeat.status === 'AVAILABLE') targetSeat.status = 'OCCUPIED';
    else if (targetSeat.status === 'OCCUPIED') targetSeat.status = 'CLEANING';
    else if (targetSeat.status === 'CLEANING') {
      const next = waitList.find(w => w.prefType === targetSeat.type || w.prefType === 'ANY');
      if (next) {
        matchedGuest = next;
        targetSeat.status = 'OCCUPIED';
      } else {
        targetSeat.status = 'AVAILABLE';
      }
    }

    setSeats(currentSeats);
    await fetch('/api/seats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shopId, seats: currentSeats }) });
    if (matchedGuest) {
      await fetch('/api/waiting', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: matchedGuest.id }) });
      fetchData();
    }
  };

  return (
    <main style={{ padding: '20px' }}>
      <h1>{shopId} 管理パネル</h1>
      <button onClick={() => setIsEditMode(!isEditMode)}>{isEditMode ? '編集終了' : 'レイアウト編集'}</button>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={{ width: '250px', background: 'white', padding: '15px' }}>
          <h3>待ちリスト</h3>
          {waitList.map(w => <div key={w.id}>{w.name}様({w.partySize}名)</div>)}
        </div>
        <div style={{ flex: 1, height: '500px', background: '#ccc', position: 'relative' }}>
          {seats.map(s => (
            <div key={s.id} onClick={() => handleSeatAction(s.id)} style={{ position: 'absolute', left: s.x, top: s.y, width: '60px', height: '40px', background: s.status === 'OCCUPIED' ? 'red' : 'white', border: '1px solid black' }}>
              {s.code}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
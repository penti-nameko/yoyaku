"use client";
import React, { useState } from 'react';

export default function ReservationForm({ seats }: { seats: any[] }) {
  const [preference, setPreference] = useState('any');
  const [guests, setGuests] = useState(2);

  const findBestSeat = () => {
    let availableSeats = seats.filter(s => s.status === 'available');
    if (preference === 'window') availableSeats = availableSeats.filter(s => s.type === 'window');
    if (preference === 'aisle') availableSeats = availableSeats.filter(s => s.type === 'aisle');
    return availableSeats[0];
  };

  const recommendedSeat = findBestSeat();

  const handleReservation = async () => {
    if (!recommendedSeat) return;
    const res = await fetch(`/api/seats/${recommendedSeat.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'reserved' }),
    });
    if (res.ok) {
      alert(`【予約完了】${recommendedSeat.code}番テーブルをご用意しました。ご来店をお待ちしております。`);
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-stone-200 border border-stone-100">
      <div className="text-center">
        <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter">Table Reservation</span>
        <h2 className="text-2xl font-black mt-2 text-stone-800">ご来店予約</h2>
      </div>

      {/* 人数選択 */}
      <div className="space-y-3">
        <p className="text-center text-xs font-bold text-stone-400 italic">Guests</p>
        <div className="flex justify-center items-center gap-8 bg-stone-50 py-4 rounded-3xl border border-stone-100">
          <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-stone-200 shadow-sm text-2xl hover:bg-orange-50 active:scale-90 transition-all">-</button>
          <div className="text-center min-w-[80px]">
            <span className="text-4xl font-black text-stone-700">{guests}</span>
            <span className="ml-1 text-sm font-bold text-stone-500">名</span>
          </div>
          <button onClick={() => setGuests(guests + 1)} className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-stone-200 shadow-sm text-2xl hover:bg-orange-50 active:scale-90 transition-all">+</button>
        </div>
      </div>

      {/* 希望エリア */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { id: 'window', label: '窓際', icon: '☀️' },
          { id: 'aisle', label: '通路', icon: '🚶' },
          { id: 'any', label: '指定なし', icon: '🍴' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setPreference(item.id)}
            className={`flex flex-col items-center gap-2 py-4 rounded-3xl border-2 transition-all duration-300 ${
              preference === item.id 
              ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-inner' 
              : 'border-transparent bg-stone-50 text-stone-400 hover:bg-stone-100'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-bold">{item.label}</span>
          </button>
        ))}
      </div>

      {/* 提案エリア */}
      <div className="relative group overflow-hidden bg-stone-900 p-8 rounded-[2rem] text-center shadow-xl shadow-stone-300">
        {recommendedSeat ? (
          <>
            <p className="text-[10px] text-stone-400 font-bold tracking-[0.2em] mb-1">RECOMMENDED TABLE</p>
            <div className="text-5xl font-black text-white">{recommendedSeat.code}</div>
          </>
        ) : (
          <p className="text-stone-400 font-bold py-4">申し訳ございません、満席です</p>
        )}
      </div>

      <button
        disabled={!recommendedSeat}
        onClick={handleReservation}
        className="w-full bg-orange-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-lg shadow-orange-100 hover:bg-orange-700 active:scale-[0.97] transition-all disabled:bg-stone-200 disabled:shadow-none"
      >
        予約を確定する
      </button>
    </div>
  );
}
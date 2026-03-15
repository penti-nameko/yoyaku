"use client";
import React, { useState } from 'react';

export default function SeatMap({ seats, isAdmin = false }: { seats: any[], isAdmin?: boolean }) {
  const [localSeats, setLocalSeats] = useState(seats);

  return (
    <div className="relative w-full h-[650px] bg-stone-50 rounded-[3rem] border-[16px] border-white shadow-2xl overflow-hidden p-10 ring-1 ring-stone-100">
      {/* キッチン・エントランスなどの装飾 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 px-12 py-2 bg-stone-200 rounded-b-3xl text-[10px] text-stone-500 font-black tracking-widest uppercase">Kitchen / Counter</div>
      <div className="absolute bottom-4 left-4 text-[10px] text-stone-300 font-bold rotate-90 origin-left">ENTRANCE</div>

      {localSeats.map((seat) => (
        <div
          key={seat.id}
          className="absolute transition-all duration-300"
          style={{ left: seat.x, top: seat.y }}
        >
          <div className="flex flex-col items-center gap-1">
            {/* テーブル本体 */}
            <div className={`
              relative w-16 h-12 rounded-xl flex items-center justify-center transition-all shadow-sm
              ${seat.status === 'reserved' 
                ? 'bg-stone-200 text-stone-400' 
                : 'bg-white border-2 border-orange-100 text-stone-800 shadow-orange-900/5 hover:border-orange-400 hover:shadow-md'}
            `}>
              <span className="text-xs font-black">{seat.code}</span>
              
              {/* 四隅の「椅子」ドット */}
              <div className={`absolute -top-1 -left-1 w-2.5 h-2.5 rounded-sm ${seat.status === 'reserved' ? 'bg-stone-300' : 'bg-stone-200'}`}></div>
              <div className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-sm ${seat.status === 'reserved' ? 'bg-stone-300' : 'bg-stone-200'}`}></div>
              <div className={`absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-sm ${seat.status === 'reserved' ? 'bg-stone-300' : 'bg-stone-200'}`}></div>
              <div className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-sm ${seat.status === 'reserved' ? 'bg-stone-300' : 'bg-stone-200'}`}></div>
            </div>

            {/* ラベル */}
            <div className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${
              seat.type === 'window' ? 'bg-blue-50 text-blue-500' : 
              seat.type === 'aisle' ? 'bg-emerald-50 text-emerald-500' : 'bg-stone-100 text-stone-400'
            }`}>
              {seat.type === 'window' ? 'Window' : seat.type === 'aisle' ? 'Aisle' : 'Normal'}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
"use client";
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function CustomerPage() {
  const { shopId } = useParams();
  
  // 入力用ステート
  const [customerName, setCustomerName] = useState("");
  const [prefType, setPrefType] = useState("ANY");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  
  // 表示用ステート
  const [waitingCount, setWaitingCount] = useState(0);
  const [ticket, setTicket] = useState(null); // 発行された整理券情報

  // 現在の待ち組数を取得
  const fetchStatus = async () => {
    if (!shopId) return;
    try {
      const res = await fetch(`/api/waiting?shopId=${shopId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setWaitingCount(data.length);
      }
    } catch (e) {
      console.error("待ち状況の取得に失敗しました");
    }
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 10000); // 10秒おきに更新
    return () => clearInterval(timer);
  }, [shopId]);

  // 受付ボタン押下時
  const handleRegister = async () => {
    const total = Number(adults) + Number(children);
    if (!customerName) return alert("お名前を入力してください");
    if (total <= 0) return alert("人数を入力してください");

    try {
      const res = await fetch('/api/waiting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          shopId, 
          name: customerName, 
          prefType, 
          partySize: total 
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTicket(data); // サーバーから返ってきた整理券（number, status含む）を保持
      } else {
        const err = await res.json();
        alert("エラー: " + err.error);
      }
    } catch (e) {
      alert("通信エラーが発生しました");
    }
  };

  // --- 整理券表示画面 (登録完了後) ---
  if (ticket) {
    const isDirectEntry = ticket.status === 'COMPLETED'; // API側で即案内判定された場合

    return (
      <main style={{ backgroundColor: '#fdfcfb', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '30px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <div style={{ fontSize: '60px', marginBottom: '10px' }}>{isDirectEntry ? '🎉' : '✅'}</div>
          
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: isDirectEntry ? '#16a34a' : '#333' }}>
            {isDirectEntry ? 'そのままお入りください' : '受付が完了しました'}
          </h2>
          
          <p style={{ color: '#666', marginTop: '10px' }}>整理券番号</p>
          <div style={{ fontSize: '100px', fontWeight: '900', color: '#ea580c', lineHeight: '1', margin: '10px 0' }}>
            {ticket.number}
          </div>
          
          <div style={{ background: '#f9fafb', padding: '20px', borderRadius: '15px', marginBottom: '30px', textAlign: 'left' }}>
            <p style={{ margin: '5px 0' }}><strong>お名前:</strong> {ticket.name} 様</p>
            <p style={{ margin: '5px 0' }}><strong>人数:</strong> {ticket.partySize} 名</p>
            <p style={{ margin: '5px 0' }}><strong>希望:</strong> {ticket.prefType === 'ANY' ? '指定なし' : ticket.prefType === 'TABLE' ? 'テーブル' : 'カウンター'}</p>
          </div>

          {!isDirectEntry && (
            <p style={{ color: '#ea580c', fontWeight: 'bold', marginBottom: '20px' }}>
              順番が来ましたらスタッフがお呼びします。<br/>しばらくお待ちください。
            </p>
          )}

          <button 
            onClick={() => { setTicket(null); setCustomerName(""); }}
            style={{ width: '100%', padding: '15px', background: '#333', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            次の方へ（トップへ戻る）
          </button>
        </div>
      </main>
    );
  }

  // --- 受付入力画面 (初期表示) ---
  return (
    <main style={{ backgroundColor: '#fdfcfb', minHeight: '100vh', padding: '20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: '#ea580c', marginBottom: '20px' }}>順番待ち受付</h1>
      <p style={{ fontSize: '14px', color: '#666' }}>店舗ID: {shopId}</p>

      {/* 待ち状況パネル */}
      <div style={{ background: '#333', color: 'white', padding: '30px', borderRadius: '25px', maxWidth: '400px', margin: '20px auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
        <p style={{ margin: 0, opacity: 0.8 }}>現在の待ち組数</p>
        <div style={{ fontSize: '60px', fontWeight: '900' }}>{waitingCount}<span style={{ fontSize: '24px', marginLeft: '5px' }}>組</span></div>
      </div>

      {/* 受付フォーム */}
      <div style={{ background: 'white', padding: '30px', borderRadius: '25px', maxWidth: '400px', margin: '0 auto', textAlign: 'left', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
        <label style={{ fontSize: '14px', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>お名前 (カタカナ)</label>
        <input 
          placeholder="例: サトウ" 
          value={customerName} 
          onChange={e => setCustomerName(e.target.value)} 
          style={{ width: '100%', padding: '15px', marginBottom: '20px', borderRadius: '12px', border: '1px solid #ddd', fontSize: '16px', boxSizing: 'border-box' }} 
        />

        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '12px', color: '#666' }}>大人</label>
            <input type="number" value={adults} min="1" onChange={e => setAdults(Number(e.target.value))} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '12px', color: '#666' }}>子供</label>
            <input type="number" value={children} min="0" onChange={e => setChildren(Number(e.target.value))} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
          </div>
        </div>

        <label style={{ fontSize: '14px', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>ご希望のお席</label>
        <select 
          value={prefType} 
          onChange={e => setPrefType(e.target.value)} 
          style={{ width: '100%', padding: '15px', marginBottom: '30px', borderRadius: '12px', border: '1px solid #ddd', fontSize: '16px', backgroundColor: 'white' }}
        >
          <option value="ANY">どちらでも</option>
          <option value="TABLE">テーブル席</option>
          <option value="COUNTER">カウンター席</option>
        </select>

        <button 
          onClick={handleRegister} 
          style={{ width: '100%', padding: '20px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(234,88,12,0.3)' }}
        >
          受付票を発行する
        </button>
      </div>
    </main>
  );
}
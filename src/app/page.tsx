"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CustomerPage() {
  const [waitingCount, setWaitingCount] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [prefType, setPrefType] = useState("ANY");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const router = useRouter();

  // 待ち件数を取得
  const updateWaitingStatus = async () => {
    try {
      const res = await fetch('/api/waiting');
      const data = await res.json();
      if (Array.isArray(data)) {
        setWaitingCount(data.length);
      }
    } catch (e) {
      console.error("データ取得失敗");
    }
  };

  useEffect(() => {
    updateWaitingStatus();
    const timer = setInterval(updateWaitingStatus, 10000); // 10秒更新
    return () => clearInterval(timer);
  }, []);

  const handleRegister = async () => {
    const totalPeople = Number(adults) + Number(children);
    if (!customerName) return alert("お名前を入力してください");
    if (totalPeople <= 0) return alert("人数を入力してください");

    try {
      const res = await fetch('/api/waiting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: customerName, 
          prefType: prefType, 
          partySize: totalPeople 
        }),
      });

      if (res.ok) {
        alert(`${customerName}様、受付完了しました！`);
        setCustomerName("");
        setAdults(2);
        setChildren(0);
        updateWaitingStatus();
      } else {
        const errorData = await res.json();
        alert("エラー: " + (errorData.error || "登録に失敗しました"));
      }
    } catch (e) {
      alert("サーバーと通信できませんでした。");
    }
  };

  return (
    <main style={{ backgroundColor: '#fdfcfb', minHeight: '100vh', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ color: '#ea580c', fontSize: '24px', fontWeight: 'bold', marginBottom: '30px' }}>順番待ち受付</h1>
        
        {/* 待ち人数表示 */}
        <div style={{ background: '#333', color: 'white', padding: '30px', borderRadius: '20px', marginBottom: '20px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
          <p style={{ opacity: 0.8, fontSize: '16px' }}>現在の待ち状況</p>
          <div style={{ fontSize: '60px', fontWeight: 'bold', margin: '5px 0' }}>
            {waitingCount}<span style={{ fontSize: '20px', marginLeft: '5px' }}>組</span>
          </div>
          <p style={{ fontSize: '12px', opacity: 0.6 }}>※およその待ち時間: {waitingCount * 10} 分</p>
        </div>

        {/* 受付フォーム */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>お名前</label>
          <input 
            type="text" 
            placeholder="カタカナでお名前を入力" 
            value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)} 
            style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '10px', border: '1px solid #ddd', marginBottom: '20px', boxSizing: 'border-box' }} 
          />
          
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>人数</label>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '12px', color: '#666' }}>大人</span>
              <input type="number" min="0" value={adults} onChange={e => setAdults(Number(e.target.value))} style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '12px', color: '#666' }}>子供</span>
              <input type="number" min="0" value={children} onChange={e => setChildren(Number(e.target.value))} style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
            </div>
          </div>

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>ご希望のお席</label>
          <select 
            value={prefType} 
            onChange={(e) => setPrefType(e.target.value)} 
            style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '10px', border: '1px solid #ddd', marginBottom: '25px', backgroundColor: 'white' }}
          >
            <option value="ANY">どちらでも（早く空いた方）</option>
            <option value="TABLE">テーブル席</option>
            <option value="COUNTER">カウンター席</option>
          </select>

          <button 
            onClick={handleRegister} 
            style={{ width: '100%', padding: '18px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '12px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            受付票を発行する
          </button>
        </div>

        <button 
          onClick={() => router.push('/admin/login')}
          style={{ marginTop: '40px', background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '11px' }}
        >
          店員用ログイン
        </button>
      </div>
    </main>
  );
}
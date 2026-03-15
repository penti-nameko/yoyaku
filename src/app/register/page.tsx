"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ShopRegisterPage() {
  const [formData, setFormData] = useState({ name: '', loginId: '', password: '' });
  const [createdId, setCreatedId] = useState('');
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        setCreatedId(data.shopId);
        alert("店舗登録が完了しました！");
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert("通信エラーが発生しました");
    }
  };

  if (createdId) {
    return (
      <div style={{ maxWidth: '500px', margin: '100px auto', padding: '30px', background: 'white', borderRadius: '20px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#16a34a' }}>🎉 登録完了！</h2>
        <p style={{ margin: '20px 0', fontSize: '14px' }}>店舗の専用URLが発行されました。</p>
        
        <div style={{ background: '#f9fafb', padding: '15px', borderRadius: '10px', textAlign: 'left', marginBottom: '20px' }}>
          <p><strong>お客さま受付用URL:</strong><br />
          <a href={`/${createdId}`} target="_blank" style={{ color: '#ea580c' }}>{window.location.origin}/{createdId}</a></p>
          <br />
          <p><strong>管理画面URL:</strong><br />
          <a href={`/admin/${createdId}`} target="_blank" style={{ color: '#3b82f6' }}>{window.location.origin}/admin/{createdId}</a></p>
        </div>
        
        <button onClick={() => router.push(`/${createdId}`)} style={{ padding: '12px 20px', background: '#333', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
          受付画面へ移動する
        </button>
      </div>
    );
  }

  return (
    <main style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>店舗アカウント作成</h1>
        <p style={{ fontSize: '12px', color: '#999', marginBottom: '30px', textAlign: 'center' }}>サービスを開始するために店舗情報を入力してください</p>
        
        <form onSubmit={handleRegister}>
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>店舗名</label>
          <input type="text" required placeholder="例: カフェ・サンプル" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
            style={{ width: '100%', padding: '12px', margin: '8px 0 20px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
          
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>ログインID（URLになります）</label>
          <input type="text" required placeholder="例: my-shop-01" value={formData.loginId} onChange={e => setFormData({...formData, loginId: e.target.value})} 
            style={{ width: '100%', padding: '12px', margin: '8px 0 20px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
          
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>パスワード</label>
          <input type="password" required placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
            style={{ width: '100%', padding: '12px', margin: '8px 0 30px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
          
          <button type="submit" style={{ width: '100%', padding: '15px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
            新しく店舗を登録する
          </button>
        </form>
      </div>
    </main>
  );
}
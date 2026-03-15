"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [pw, setPw] = useState("");
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === "1234") {
      sessionStorage.setItem("isAdmin", "true");
      router.push('/admin');
    } else {
      alert("パスワードが違います");
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      backgroundColor: '#f8f9fa',
      fontFamily: 'sans-serif'
    }}>
      <div style={{ 
        background: 'white', 
        padding: '40px', 
        borderRadius: '20px', 
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)', 
        textAlign: 'center',
        width: '100%',
        maxWidth: '350px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '25px', color: '#333' }}>
          店員用ログイン
        </h2>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px', textAlign: 'left' }}>
            <label style={{ fontSize: '12px', color: '#666', marginBottom: '5px', display: 'block' }}>
              アクセスパスワード
            </label>
            <input 
              type="password" 
              value={pw} 
              onChange={(e) => setPw(e.target.value)} 
              placeholder="password"
              autoFocus
              style={{ 
                width: '100%', 
                padding: '15px', 
                fontSize: '18px', 
                letterSpacing: '5px',
                borderRadius: '12px', 
                border: '2px solid #eee', 
                outline: 'none',
                boxSizing: 'border-box',
                textAlign: 'center',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#ea580c'}
              onBlur={(e) => e.target.style.borderColor = '#eee'}
            />
          </div>

          <button 
            type="submit"
            style={{ 
              width: '100%', 
              padding: '15px', 
              background: '#333', 
              color: 'white', 
              border: 'none', 
              borderRadius: '12px', 
              fontSize: '16px', 
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#000'}
            onMouseOut={(e) => e.currentTarget.style.background = '#333'}
          >
            ログイン
          </button>
        </form>

        <button 
          onClick={() => router.push('/')}
          style={{ 
            marginTop: '20px', 
            background: 'none', 
            border: 'none', 
            color: '#999', 
            fontSize: '13px', 
            textDecoration: 'underline',
            cursor: 'pointer' 
          }}
        >
          ← 受付画面へ戻る
        </button>
      </div>
    </div>
  );
}
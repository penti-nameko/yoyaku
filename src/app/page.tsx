"use client";
import { useRouter } from 'next/navigation';

export default function RootLandingPage() {
  const router = useRouter();

  return (
    <main style={{ 
      backgroundColor: '#fff', 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontFamily: 'sans-serif',
      textAlign: 'center',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '48px', fontWeight: '900', color: '#333', marginBottom: '10px' }}>
        WaitFlow
      </h1>
      <p style={{ color: '#666', marginBottom: '40px', fontSize: '18px' }}>
        スマートな多店舗対応・順番待ち管理システム
      </p>
      
      <div style={{ display: 'flex', gap: '20px', flexDirection: 'column' }}>
        <button 
          onClick={() => router.push('/register')} 
          style={{ 
            padding: '18px 40px', 
            background: '#ea580c', 
            color: 'white', 
            border: 'none', 
            borderRadius: '15px', 
            fontSize: '20px', 
            fontWeight: 'bold', 
            cursor: 'pointer', 
            boxShadow: '0 4px 15px rgba(234,88,12,0.3)' 
          }}
        >
          新しく店舗を登録する
        </button>
        
        <p style={{ marginTop: '20px', fontSize: '14px', color: '#999' }}>
          ※ご利用中の店舗URL（例: /shop-name）へアクセスして受付を開始してください
        </p>
      </div>
    </main>
  );
}
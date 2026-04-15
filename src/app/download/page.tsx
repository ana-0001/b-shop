import Link from 'next/link';

export default function DownloadPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '2rem',
      }}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '1.5rem',
          padding: '3rem',
          maxWidth: '500px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '4rem',
            marginBottom: '1rem',
          }}
        >
          🛒
        </div>
        <h1
          style={{
            color: '#f8fafc',
            fontSize: '2rem',
            fontWeight: 800,
            marginBottom: '0.5rem',
          }}
        >
          B-Shop Project
        </h1>
        <p
          style={{
            color: '#94a3b8',
            fontSize: '1rem',
            marginBottom: '2rem',
            lineHeight: 1.6,
          }}
        >
          منصة تجارة إلكترونية كاملة مبنية بـ Next.js 16 + TypeScript + Prisma + SQLite
        </p>

        <div
          style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            borderRadius: '1rem',
            padding: '1.5rem',
            marginBottom: '2rem',
          }}
        >
          <p style={{ color: '#38bdf8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            محتويات المشروع
          </p>
          <ul
            style={{
              color: '#cbd5e1',
              fontSize: '0.85rem',
              listStyle: 'none',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <li>✅ 16 مسار API كامل</li>
            <li>✅ لوحة تحكم Dashboard</li>
            <li>✅ إدارة المنتجات والطلبات</li>
            <li>✅ نظام مصادقة JWT كامل</li>
            <li>✅ واجهة عربية بالكامل RTL</li>
            <li>✅ تصميم متجاوب مع shadcn/ui</li>
          </ul>
        </div>

        <a
          href="/api/download"
          download
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            color: '#fff',
            padding: '1rem 2.5rem',
            borderRadius: '0.75rem',
            fontSize: '1.1rem',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
          }}
        >
          ⬇️ تحميل المشروع (ZIP)
        </a>

        <p
          style={{
            color: '#64748b',
            fontSize: '0.75rem',
            marginTop: '1.5rem',
          }}
        >
          الحجم: ~157 KB | بدون node_modules
        </p>
      </div>
    </div>
  );
}

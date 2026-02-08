import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = React.useState({ invoices: 0, pending: 0 });

  React.useEffect(() => {
    const q = user?.role === 'vendor' ? '' : '?status=submitted&status=site_check&status=director_approved&status=executive_approved';
    api.get('/invoices' + (q || '')).then((res) => {
      const data = res.data.data || [];
      setStats({
        invoices: data.length,
        pending: data.filter((i) => ['submitted', 'site_check', 'director_approved', 'executive_approved'].includes(i.status)).length,
      });
    }).catch(() => {});
  }, [user?.role]);

  return (
    <div>
      <h1>ホーム</h1>
      <p>ようこそ、{user?.name} さん。</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>請求</h3>
          <p><Link to="/invoices">請求一覧</Link></p>
          {user?.role === 'vendor' && <p><Link to="/invoices/new">新規請求</Link></p>}
        </div>
        {user?.role !== 'vendor' && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>承認</h3>
            <p><Link to="/approvals">承認一覧</Link></p>
            {stats.pending > 0 && <p className="alert alert-info">未処理: {stats.pending}件</p>}
          </div>
        )}
        {['admin', 'accounting', 'executive'].includes(user?.role) && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>経理</h3>
            <p><Link to="/accounting">集計・出力</Link></p>
          </div>
        )}
        {user?.role === 'admin' && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>管理</h3>
            <p><Link to="/admin/users">ユーザー</Link></p>
            <p><Link to="/admin/sites">現場</Link></p>
            <p><Link to="/admin/projects">工事</Link></p>
          </div>
        )}
        {(user?.role === 'vendor' || user?.role === 'admin') && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>協力業者</h3>
            <p><Link to="/vendors">協力業者一覧</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

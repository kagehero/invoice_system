import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabels = {
  admin: '管理者',
  vendor: '協力業者',
  site_staff: '現場担当',
  site_director: '所長',
  executive: '役員',
  accounting: '経理',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <NavLink to="/">ホーム</NavLink>
          {(user?.role === 'vendor' || user?.role === 'admin') && <NavLink to="/vendors">協力業者</NavLink>}
          <NavLink to="/invoices">請求一覧</NavLink>
          {user?.role !== 'vendor' && <NavLink to="/approvals">承認</NavLink>}
          {['admin', 'accounting', 'executive'].includes(user?.role) && <NavLink to="/accounting">経理集計</NavLink>}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/users">ユーザー管理</NavLink>
              <NavLink to="/admin/sites">現場管理</NavLink>
              <NavLink to="/admin/projects">工事管理</NavLink>
            </>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>{user?.name}（{roleLabels[user?.role] || user?.role}）</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>ログアウト</button>
        </div>
      </nav>
      <main className="container" style={{ paddingTop: '1rem', paddingBottom: '2rem' }}>
        <Outlet />
      </main>
    </>
  );
}

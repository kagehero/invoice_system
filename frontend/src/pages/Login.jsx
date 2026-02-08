import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getHealth } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const testBackend = async () => {
    setBackendStatus(null);
    try {
      const { data } = await getHealth();
      setBackendStatus({ ok: true, data });
    } catch (err) {
      setBackendStatus({ ok: false, message: err.message, response: err.response?.status });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 400, marginTop: '3rem' }}>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>功和建設　紙レス請求システム</h1>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>ログイン</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>メールアドレス</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="form-group">
            <label>パスワード</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>
        <p className="mt-2">
          <Link to="/register">新規登録（協力業者）</Link>
        </p>
        <p className="mt-2" style={{ fontSize: '0.9rem' }}>
          <button type="button" className="btn" style={{ marginRight: '0.5rem' }} onClick={testBackend}>
            バックエンド接続テスト
          </button>
          {backendStatus && (
            <span style={{ color: backendStatus.ok ? 'green' : 'red' }}>
              {backendStatus.ok ? `OK: ${backendStatus.data?.timestamp || ''}` : `失敗: ${backendStatus.message}${backendStatus.response ? ` (${backendStatus.response})` : ''}`}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

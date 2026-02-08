import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    companyName: '',
    companyNameKana: '',
    postalCode: '',
    address: '',
    tel: '',
    fax: '',
    representativeName: '',
    bankName: '',
    bankBranch: '',
    accountType: '',
    accountNumber: '',
    accountHolder: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { ...form, role: 'vendor' });
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || '登録に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 560, marginTop: '2rem' }}>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>協力業者　新規登録</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>メールアドレス *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>パスワード（6文字以上） *</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <div className="form-group">
            <label>担当者名 *</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <hr style={{ margin: '1rem 0' }} />
          <div className="form-group">
            <label>会社名 *</label>
            <input name="companyName" value={form.companyName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>会社名（カナ）</label>
            <input name="companyNameKana" value={form.companyNameKana} onChange={handleChange} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>郵便番号</label>
              <input name="postalCode" value={form.postalCode} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>住所</label>
              <input name="address" value={form.address} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>TEL</label>
              <input name="tel" value={form.tel} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>FAX</label>
              <input name="fax" value={form.fax} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>代表者名</label>
            <input name="representativeName" value={form.representativeName} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>銀行名</label>
            <input name="bankName" value={form.bankName} onChange={handleChange} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>支店名</label>
              <input name="bankBranch" value={form.bankBranch} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>預金種目</label>
              <input name="accountType" value={form.accountType} onChange={handleChange} placeholder="当座預金など" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>口座番号</label>
              <input name="accountNumber" value={form.accountNumber} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>口座名義</label>
              <input name="accountHolder" value={form.accountHolder} onChange={handleChange} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? '登録中...' : '登録'}
          </button>
        </form>
        <p className="mt-2">
          <Link to="/login">ログインはこちら</Link>
        </p>
      </div>
    </div>
  );
}

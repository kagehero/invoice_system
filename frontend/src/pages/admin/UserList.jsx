import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const roleLabels = { admin: '管理者', vendor: '協力業者', site_staff: '現場担当', site_director: '所長', executive: '役員', accounting: '経理' };

export default function UserList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'vendor', vendorId: '', siteIds: [] });
  const [vendors, setVendors] = useState([]);
  const [sites, setSites] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/users').then((res) => setList(res.data.data || [])).catch(() => setList([])).finally(() => setLoading(false));
    api.get('/vendors', { params: { limit: 200 } }).then((res) => setVendors(res.data.data || [])).catch(() => {});
    api.get('/sites', { params: { limit: 200 } }).then((res) => setSites(res.data.data || [])).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users', form);
      setForm({ email: '', password: '', name: '', role: 'vendor', vendorId: '', siteIds: [] });
      setShowForm(false);
      const { data } = await api.get('/users');
      setList(data.data || []);
    } catch (err) {
      alert(err.response?.data?.message || '登録に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>読み込み中...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>ユーザー管理</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'キャンセル' : '新規ユーザー'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card mt-2">
          <div className="form-row">
            <div className="form-group">
              <label>メール *</label>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>パスワード *</label>
              <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required minLength={6} />
            </div>
            <div className="form-group">
              <label>氏名 *</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>ロール</label>
              <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          {form.role === 'vendor' && (
            <div className="form-group">
              <label>協力業者</label>
              <select value={form.vendorId} onChange={(e) => setForm((f) => ({ ...f, vendorId: e.target.value }))}>
                <option value="">選択</option>
                {vendors.map((v) => <option key={v._id} value={v._id}>{v.companyName}</option>)}
              </select>
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '登録'}</button>
        </form>
      )}
      <div className="card table-wrap mt-2">
        <table>
          <thead>
            <tr><th>メール</th><th>氏名</th><th>ロール</th><th>協力業者</th><th>有効</th></tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u._id}>
                <td>{u.email}</td>
                <td>{u.name}</td>
                <td>{roleLabels[u.role]}</td>
                <td>{u.vendorId?.companyName || '-'}</td>
                <td>{u.isActive !== false ? '有効' : '無効'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

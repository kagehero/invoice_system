import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function SiteList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', startDate: '', plannedEndDate: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/sites', { params: { limit: 200 } }).then((res) => setList(res.data.data || [])).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/sites', {
        ...form,
        startDate: form.startDate || undefined,
        plannedEndDate: form.plannedEndDate || undefined,
      });
      setList((prev) => [data.data, ...prev]);
      setForm({ name: '', address: '', startDate: '', plannedEndDate: '' });
      setShowForm(false);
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
        <h1 style={{ margin: 0 }}>現場管理</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'キャンセル' : '新規現場'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card mt-2">
          <div className="form-group">
            <label>現場名 *</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>住所</label>
            <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>着工日</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>竣工予定日</label>
              <input type="date" value={form.plannedEndDate} onChange={(e) => setForm((f) => ({ ...f, plannedEndDate: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '登録'}</button>
        </form>
      )}
      <div className="card table-wrap mt-2">
        <table>
          <thead>
            <tr><th>現場名</th><th>住所</th><th>着工日</th><th>竣工予定日</th></tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.address}</td>
                <td>{s.startDate ? new Date(s.startDate).toLocaleDateString('ja-JP') : '-'}</td>
                <td>{s.plannedEndDate ? new Date(s.plannedEndDate).toLocaleDateString('ja-JP') : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

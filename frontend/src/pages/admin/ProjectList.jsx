import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function ProjectList() {
  const [list, setList] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', siteId: '', contractAmount: 0, startDate: '', plannedEndDate: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/projects', { params: { limit: 200 } }).then((res) => res.data.data || []).catch(() => []),
      api.get('/sites', { params: { limit: 200 } }).then((res) => res.data.data || []).catch(() => []),
    ]).then(([projects, siteList]) => {
      setList(projects);
      setSites(siteList);
    }).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/projects', {
        ...form,
        contractAmount: Number(form.contractAmount) || 0,
        startDate: form.startDate || undefined,
        plannedEndDate: form.plannedEndDate || undefined,
      });
      setList((prev) => [data.data, ...prev]);
      setForm({ name: '', siteId: '', contractAmount: 0, startDate: '', plannedEndDate: '' });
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
        <h1 style={{ margin: 0 }}>工事管理</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'キャンセル' : '新規工事'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card mt-2">
          <div className="form-group">
            <label>工事名 *</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>現場 *</label>
            <select value={form.siteId} onChange={(e) => setForm((f) => ({ ...f, siteId: e.target.value }))} required>
              <option value="">選択</option>
              {sites.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>契約金額（税抜）</label>
            <input type="number" value={form.contractAmount} onChange={(e) => setForm((f) => ({ ...f, contractAmount: e.target.value }))} />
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
            <tr><th>工事名</th><th>現場</th><th>契約金額</th><th>着工日</th><th>竣工予定日</th></tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.siteId?.name || '-'}</td>
                <td>{Number(p.contractAmount || 0).toLocaleString()}円</td>
                <td>{p.startDate ? new Date(p.startDate).toLocaleDateString('ja-JP') : '-'}</td>
                <td>{p.plannedEndDate ? new Date(p.plannedEndDate).toLocaleDateString('ja-JP') : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

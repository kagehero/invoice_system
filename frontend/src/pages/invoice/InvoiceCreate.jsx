import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const typeLabel = { progress: '出来高', labor: '常用', material: '材料' };

export default function InvoiceCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState({
    projectId: '',
    vendorId: '',
    invoiceType: 'progress',
    periodYear: new Date().getFullYear(),
    periodMonth: new Date().getMonth() + 1,
    contractAmount: 0,
    previousCumulativeAmount: 0,
    remark: '',
    items: [{ workTypeName: '', quantity: 0, unit: '', unitPrice: 0, amount: 0, remark: '' }],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/projects', { params: { limit: 200 } }).then((res) => setProjects(res.data.data || [])).catch(() => {});
    if (user?.role === 'admin') api.get('/vendors', { params: { limit: 200 } }).then((res) => setVendors(res.data.data || [])).catch(() => {});
  }, [user?.role]);

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { workTypeName: '', quantity: 0, unit: '', unitPrice: 0, amount: 0, remark: '' }] }));
  const removeItem = (idx) => setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  const updateItem = (idx, field, value) => {
    setForm((f) => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === 'quantity' || field === 'unitPrice') {
        const q = Number(items[idx].quantity) || 0;
        const p = Number(items[idx].unitPrice) || 0;
        items[idx].amount = q * p;
      }
      return { ...f, items };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form };
      if (user?.role === 'vendor') delete payload.vendorId;
      const { data } = await api.post('/invoices', payload);
      navigate(`/invoices/${data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || '保存に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const totalExcludingTax = form.items.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const taxRate = 0.1;
  const taxAmount = Math.round(totalExcludingTax * taxRate);
  const totalIncludingTax = totalExcludingTax + taxAmount;

  return (
    <div>
      <h1>新規請求</h1>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="card">
        {user?.role === 'admin' && (
          <div className="form-group">
            <label>協力業者</label>
            <select value={form.vendorId} onChange={(e) => setForm((f) => ({ ...f, vendorId: e.target.value }))} required>
              <option value="">選択</option>
              {vendors.map((v) => <option key={v._id} value={v._id}>{v.companyName}</option>)}
            </select>
          </div>
        )}
        <div className="form-row">
          <div className="form-group">
            <label>工事 *</label>
            <select value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))} required>
              <option value="">選択</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>請求種別</label>
            <select value={form.invoiceType} onChange={(e) => setForm((f) => ({ ...f, invoiceType: e.target.value }))}>
              {Object.entries(typeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>対象年 *</label>
            <input type="number" min={2020} max={2100} value={form.periodYear} onChange={(e) => setForm((f) => ({ ...f, periodYear: parseInt(e.target.value) || 0 }))} />
          </div>
          <div className="form-group">
            <label>対象月 *</label>
            <select value={form.periodMonth} onChange={(e) => setForm((f) => ({ ...f, periodMonth: parseInt(e.target.value) }))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}月</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>契約金額（税抜）</label>
            <input type="number" value={form.contractAmount} onChange={(e) => setForm((f) => ({ ...f, contractAmount: Number(e.target.value) || 0 }))} />
          </div>
          <div className="form-group">
            <label>前回迄累計（税抜）</label>
            <input type="number" value={form.previousCumulativeAmount} onChange={(e) => setForm((f) => ({ ...f, previousCumulativeAmount: Number(e.target.value) || 0 }))} />
          </div>
        </div>
        <div className="form-group">
          <label>明細</label>
          {form.items.map((item, idx) => (
            <div key={idx} className="form-row" style={{ alignItems: 'flex-end', marginBottom: 8 }}>
              <input placeholder="工種名称" value={item.workTypeName} onChange={(e) => updateItem(idx, 'workTypeName', e.target.value)} style={{ minWidth: 120 }} />
              <input type="number" placeholder="数量" value={item.quantity || ''} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} style={{ width: 80 }} />
              <input placeholder="単位" value={item.unit} onChange={(e) => updateItem(idx, 'unit', e.target.value)} style={{ width: 60 }} />
              <input type="number" placeholder="単価" value={item.unitPrice || ''} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} style={{ width: 100 }} />
              <span style={{ minWidth: 90 }}>{Number(item.amount || 0).toLocaleString()}円</span>
              {form.items.length > 1 && <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeItem(idx)}>削除</button>}
            </div>
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>行追加</button>
        </div>
        <p><strong>税抜合計:</strong> {totalExcludingTax.toLocaleString()}円　<strong>消費税:</strong> {taxAmount.toLocaleString()}円　<strong>税込合計:</strong> {totalIncludingTax.toLocaleString()}円</p>
        <div className="form-group">
          <label>備考</label>
          <textarea value={form.remark} onChange={(e) => setForm((f) => ({ ...f, remark: e.target.value }))} rows={2} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '保存中...' : '下書き保存'}</button>
        <Link to="/invoices" className="btn btn-secondary ml-1">キャンセル</Link>
      </form>
    </div>
  );
}

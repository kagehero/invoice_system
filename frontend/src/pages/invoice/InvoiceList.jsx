import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const statusLabel = {
  draft: '下書き',
  submitted: '提出済',
  site_check: '現場確認中',
  director_approved: '所長承認済',
  executive_approved: '役員承認済',
  accounting_confirmed: '経理確定',
  rejected: '差し戻し',
};

const typeLabel = { progress: '出来高', labor: '常用', material: '材料' };

export default function InvoiceList() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', periodYear: '', periodMonth: '', invoiceType: '' });

  useEffect(() => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.periodYear) params.periodYear = filters.periodYear;
    if (filters.periodMonth) params.periodMonth = filters.periodMonth;
    if (filters.invoiceType) params.invoiceType = filters.invoiceType;
    api.get('/invoices', { params })
      .then((res) => setList(res.data.data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [filters.status, filters.periodYear, filters.periodMonth, filters.invoiceType]);

  if (loading) return <div>読み込み中...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ margin: 0 }}>請求一覧</h1>
        {user?.role === 'vendor' && <Link to="/invoices/new" className="btn btn-primary">新規請求</Link>}
      </div>
      <div className="card mt-2">
        <div className="form-row mb-2">
          {user?.role !== 'vendor' && (
            <div className="form-group">
              <label>ステータス</label>
              <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
                <option value="">すべて</option>
                {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label>対象年</label>
            <select value={filters.periodYear} onChange={(e) => setFilters((f) => ({ ...f, periodYear: e.target.value }))}>
              <option value="">すべて</option>
              {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}年</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>対象月</label>
            <select value={filters.periodMonth} onChange={(e) => setFilters((f) => ({ ...f, periodMonth: e.target.value }))}>
              <option value="">すべて</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}月</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>請求種別</label>
            <select value={filters.invoiceType} onChange={(e) => setFilters((f) => ({ ...f, invoiceType: e.target.value }))}>
              <option value="">すべて</option>
              {Object.entries(typeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>請求番号</th>
                {user?.role !== 'vendor' && <th>協力業者</th>}
                <th>工事名</th>
                <th>種別</th>
                <th>対象</th>
                <th className="text-right">税込金額</th>
                <th>ステータス</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((inv) => (
                <tr key={inv._id}>
                  <td>{inv.invoiceNumber}</td>
                  {user?.role !== 'vendor' && <td>{inv.vendorId?.companyName}</td>}
                  <td>{inv.projectId?.name}</td>
                  <td>{typeLabel[inv.invoiceType]}</td>
                  <td>{inv.periodYear}年{inv.periodMonth}月</td>
                  <td className="text-right">{Number(inv.amountIncludingTax || 0).toLocaleString()}円</td>
                  <td><span className={`badge badge-${inv.status}`}>{statusLabel[inv.status]}</span></td>
                  <td><Link to={`/invoices/${inv._id}`} className="btn btn-secondary btn-sm">詳細</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <p className="mt-2">請求はありません</p>}
      </div>
    </div>
  );
}

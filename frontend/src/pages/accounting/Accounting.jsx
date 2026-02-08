import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function Accounting() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ periodYear: new Date().getFullYear(), periodMonth: new Date().getMonth() + 1 });

  useEffect(() => {
    const params = {};
    if (filters.periodYear) params.periodYear = filters.periodYear;
    if (filters.periodMonth) params.periodMonth = filters.periodMonth;
    if (filters.siteId) params.siteId = filters.siteId;
    if (filters.vendorId) params.vendorId = filters.vendorId;
    api.get('/accounting/aggregation', { params })
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [filters.periodYear, filters.periodMonth, filters.siteId, filters.vendorId]);

  const handleExport = async (format) => {
    const params = new URLSearchParams();
    if (filters.periodYear) params.set('periodYear', filters.periodYear);
    if (filters.periodMonth) params.set('periodMonth', filters.periodMonth);
    const base = import.meta.env.VITE_API_URL || '';
    const url = `${base}/api/accounting/export/${format}?${params.toString()}`;
    const token = localStorage.getItem('token');
    const res = await fetch(url, { credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok) { alert('出力に失敗しました'); return; }
    const blob = await res.blob();
    const name = res.headers.get('Content-Disposition')?.match(/filename="?([^";]+)"?/)?.[1] || `export.${format === 'excel' ? 'xlsx' : 'csv'}`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (loading) return <div>読み込み中...</div>;

  const agg = data || {};
  const list = agg.list || [];
  const byVendor = agg.byVendor || [];
  const grand = agg.grandTotal || { totalExcludingTax: 0, totalTax: 0, totalIncludingTax: 0, count: 0 };

  return (
    <div>
      <h1>経理集計</h1>
      <div className="card">
        <div className="form-row mb-2">
          <div className="form-group">
            <label>対象年</label>
            <select value={filters.periodYear || ''} onChange={(e) => setFilters((f) => ({ ...f, periodYear: e.target.value ? parseInt(e.target.value) : '' }))}>
              <option value="">すべて</option>
              {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}年</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>対象月</label>
            <select value={filters.periodMonth || ''} onChange={(e) => setFilters((f) => ({ ...f, periodMonth: e.target.value ? parseInt(e.target.value) : '' }))}>
              <option value="">すべて</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}月</option>)}
            </select>
          </div>
          <div className="form-group" style={{ alignSelf: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={() => handleExport('excel')}>Excel 出力</button>
            <button type="button" className="btn btn-secondary ml-1" onClick={() => handleExport('csv')}>CSV 出力</button>
          </div>
        </div>
        <h3>集計サマリー（経理確定済みのみ）</h3>
        <p><strong>件数</strong> {grand.count}件　<strong>税抜合計</strong> {Number(grand.totalExcludingTax).toLocaleString()}円　<strong>消費税</strong> {Number(grand.totalTax).toLocaleString()}円　<strong>税込合計</strong> {Number(grand.totalIncludingTax).toLocaleString()}円</p>
      </div>
      <div className="card table-wrap">
        <h3>協力業者別</h3>
        <table>
          <thead>
            <tr>
              <th>協力業者</th>
              <th className="text-right">件数</th>
              <th className="text-right">税抜合計</th>
              <th className="text-right">税込合計</th>
            </tr>
          </thead>
          <tbody>
            {byVendor.map((v, i) => (
              <tr key={i}>
                <td>{v.vendorName}</td>
                <td className="text-right">{v.count}</td>
                <td className="text-right">{Number(v.totalExcludingTax).toLocaleString()}円</td>
                <td className="text-right">{Number(v.totalIncludingTax).toLocaleString()}円</td>
              </tr>
            ))}
          </tbody>
        </table>
        {byVendor.length === 0 && <p>データがありません</p>}
      </div>
      <div className="card table-wrap">
        <h3>明細（業者×工事）</h3>
        <table>
          <thead>
            <tr>
              <th>協力業者</th>
              <th>工事名</th>
              <th className="text-right">税抜</th>
              <th className="text-right">税込</th>
            </tr>
          </thead>
          <tbody>
            {list.map((row, i) => (
              <tr key={i}>
                <td>{row.vendorName}</td>
                <td>{row.projectName}</td>
                <td className="text-right">{Number(row.totalExcludingTax).toLocaleString()}円</td>
                <td className="text-right">{Number(row.totalIncludingTax).toLocaleString()}円</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p>データがありません</p>}
      </div>
    </div>
  );
}

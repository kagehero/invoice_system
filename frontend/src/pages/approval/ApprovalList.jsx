import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const statusLabel = {
  submitted: '提出済',
  site_check: '現場確認中',
  director_approved: '所長承認済',
  executive_approved: '役員承認済',
  accounting_confirmed: '経理確定',
  rejected: '差し戻し',
};
const typeLabel = { progress: '出来高', labor: '常用', material: '材料' };

export default function ApprovalList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    api.get('/invoices', { params })
      .then((res) => {
        const data = res.data.data || [];
        const pending = data.filter((i) => ['submitted', 'site_check', 'director_approved', 'executive_approved'].includes(i.status));
        setList(statusFilter ? data : pending);
      })
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  if (loading) return <div>読み込み中...</div>;

  return (
    <div>
      <h1>承認一覧</h1>
      <div className="form-group mb-2" style={{ maxWidth: 200 }}>
        <label>ステータス</label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">未処理のみ</option>
          {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>請求番号</th>
              <th>協力業者</th>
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
                <td>{inv.vendorId?.companyName}</td>
                <td>{inv.projectId?.name}</td>
                <td>{typeLabel[inv.invoiceType]}</td>
                <td>{inv.periodYear}年{inv.periodMonth}月</td>
                <td className="text-right">{Number(inv.amountIncludingTax || 0).toLocaleString()}円</td>
                <td><span className={`badge badge-${inv.status}`}>{statusLabel[inv.status]}</span></td>
                <td><Link to={`/approvals/${inv._id}`} className="btn btn-primary btn-sm">確認・承認</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="mt-2">該当する請求はありません</p>}
      </div>
    </div>
  );
}

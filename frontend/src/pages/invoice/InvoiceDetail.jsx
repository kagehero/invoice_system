import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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

export default function InvoiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    api.get(`/invoices/${id}`).then((res) => setInvoice(res.data.data)).catch(() => setInvoice(null)).finally(() => setLoading(false));
  }, [id]);

  const canSubmit = invoice && (invoice.status === 'draft' || invoice.status === 'rejected') && user?.role === 'vendor';
  const canApprove = invoice && ['submitted', 'site_check', 'director_approved', 'executive_approved'].includes(invoice.status) && ['site_staff', 'site_director', 'executive', 'accounting'].includes(user?.role);
  const canReject = invoice && ['submitted', 'site_check', 'director_approved', 'executive_approved'].includes(invoice.status) && ['site_staff', 'site_director', 'executive', 'accounting'].includes(user?.role);
  const requiredPrev = { site_staff: 'submitted', site_director: 'site_check', executive: 'director_approved', accounting: 'executive_approved' };
  const canDoApproval = canApprove && invoice?.status === requiredPrev[user?.role];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/invoices/${id}/submit`);
      setInvoice(data.data);
    } catch (err) {
      alert(err.response?.data?.message || '提出に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/invoices/${id}/approve`);
      setInvoice(data.data);
    } catch (err) {
      alert(err.response?.data?.message || '承認に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { alert('差し戻し理由を入力してください'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/invoices/${id}/reject`, { reason: rejectReason });
      setInvoice(data.data);
      setRejectReason('');
    } catch (err) {
      alert(err.response?.data?.message || '差し戻しに失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>読み込み中...</div>;
  if (!invoice) return <div>請求が見つかりません。<Link to="/invoices">一覧へ</Link></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ margin: 0 }}>請求詳細</h1>
        <div>
          <Link to="/invoices" className="btn btn-secondary">一覧へ</Link>
          {(invoice.status === 'draft' || invoice.status === 'rejected') && user?.role === 'vendor' && (
            <Link to={`/invoices/${id}/edit`} className="btn btn-primary ml-1">編集</Link>
          )}
        </div>
      </div>
      <div className="card mt-2">
        <p><strong>請求番号</strong> {invoice.invoiceNumber}</p>
        <p><strong>協力業者</strong> {invoice.vendorId?.companyName}</p>
        <p><strong>工事名</strong> {invoice.projectId?.name}</p>
        <p><strong>請求種別</strong> {typeLabel[invoice.invoiceType]}　<strong>対象</strong> {invoice.periodYear}年{invoice.periodMonth}月</p>
        <p><strong>契約金額（税抜）</strong> {Number(invoice.contractAmount || 0).toLocaleString()}円　<strong>前回迄累計</strong> {Number(invoice.previousCumulativeAmount || 0).toLocaleString()}円</p>
        <p><strong>税抜</strong> {Number(invoice.amountExcludingTax || 0).toLocaleString()}円　<strong>消費税</strong> {Number(invoice.taxAmount || 0).toLocaleString()}円　<strong>税込</strong> {Number(invoice.amountIncludingTax || 0).toLocaleString()}円</p>
        <p><strong>ステータス</strong> <span className={`badge badge-${invoice.status}`}>{statusLabel[invoice.status]}</span></p>
        {invoice.rejectReason && <p className="alert alert-error"><strong>差し戻し理由</strong> {invoice.rejectReason}</p>}
        <div className="table-wrap mt-2">
          <table>
            <thead>
              <tr><th>工種名称</th><th>数量</th><th>単位</th><th>単価</th><th>金額</th><th>備考</th></tr>
            </thead>
            <tbody>
              {(invoice.items || []).map((it, i) => (
                <tr key={i}>
                  <td>{it.workTypeName}</td>
                  <td>{it.quantity}</td>
                  <td>{it.unit}</td>
                  <td>{Number(it.unitPrice || 0).toLocaleString()}</td>
                  <td>{Number(it.amount || 0).toLocaleString()}</td>
                  <td>{it.remark}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invoice.remark && <p><strong>備考</strong> {invoice.remark}</p>}
        {canSubmit && <button type="button" className="btn btn-primary mt-2" onClick={handleSubmit} disabled={submitting}>{submitting ? '送信中...' : '提出する'}</button>}
        {canDoApproval && <button type="button" className="btn btn-primary mt-2" onClick={handleApprove} disabled={submitting}>{submitting ? '処理中...' : '承認'}</button>}
        {canReject && (
          <div className="mt-2">
            <input type="text" placeholder="差し戻し理由" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} style={{ marginRight: 8, width: 300 }} />
            <button type="button" className="btn btn-danger" onClick={handleReject} disabled={submitting}>差し戻し</button>
          </div>
        )}
      </div>
    </div>
  );
}

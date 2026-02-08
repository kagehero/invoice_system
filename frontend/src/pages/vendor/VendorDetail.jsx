import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const canEdit = user?.role === 'admin' || (user?.role === 'vendor' && String(user?.vendorId) === String(id));

  useEffect(() => {
    api.get(`/vendors/${id}`)
      .then((res) => {
        setVendor(res.data.data);
        setForm(res.data.data || {});
      })
      .catch(() => setVendor(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch(`/vendors/${id}`, form);
      setVendor(data.data);
      setEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>読み込み中...</div>;
  if (!vendor) return <div>協力業者が見つかりません。<Link to="/vendors">一覧へ</Link></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ margin: 0 }}>{vendor.companyName}</h1>
        <div>
          <Link to="/vendors" className="btn btn-secondary">一覧へ</Link>
          {canEdit && !editing && <button type="button" className="btn btn-primary ml-1" onClick={() => setEditing(true)}>編集</button>}
        </div>
      </div>
      <div className="card mt-2">
        {editing ? (
          <form onSubmit={handleSave}>
            <div className="form-row">
              <div className="form-group">
                <label>会社名</label>
                <input name="companyName" value={form.companyName || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>代表者名</label>
                <input name="representativeName" value={form.representativeName || ''} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label>住所</label>
              <input name="address" value={form.address || ''} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>TEL</label>
                <input name="tel" value={form.tel || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>FAX</label>
                <input name="fax" value={form.fax || ''} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label>銀行名・支店</label>
              <input name="bankName" value={form.bankName || ''} onChange={handleChange} placeholder="銀行名" />
              <input name="bankBranch" value={form.bankBranch || ''} onChange={handleChange} placeholder="支店名" style={{ marginTop: 4 }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>口座番号</label>
                <input name="accountNumber" value={form.accountNumber || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>口座名義</label>
                <input name="accountHolder" value={form.accountHolder || ''} onChange={handleChange} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '保存'}</button>
            <button type="button" className="btn btn-secondary ml-1" onClick={() => { setEditing(false); setForm(vendor); }}>キャンセル</button>
          </form>
        ) : (
          <>
            <p><strong>代表者</strong> {vendor.representativeName}</p>
            <p><strong>住所</strong> {vendor.address}</p>
            <p><strong>TEL</strong> {vendor.tel}　<strong>FAX</strong> {vendor.fax}</p>
            <p><strong>振込先</strong> {vendor.bankName} {vendor.bankBranch} {vendor.accountType} {vendor.accountNumber} {vendor.accountHolder}</p>
          </>
        )}
      </div>
    </div>
  );
}

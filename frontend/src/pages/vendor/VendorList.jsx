import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function VendorList() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const params = user?.role === 'vendor' ? {} : { search: search || undefined, limit: 50 };
    api.get('/vendors', { params })
      .then((res) => setList(res.data.data || (user?.role === 'vendor' && res.data.data === undefined ? [user.vendorId] : [])))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [user?.role, user?.vendorId, search]);

  useEffect(() => {
    if (user?.role === 'vendor' && user?.vendorId && list.length === 0 && !loading) {
      api.get(`/vendors/${user.vendorId}`).then((res) => setList([res.data.data])).catch(() => {});
    }
  }, [user?.role, user?.vendorId, list.length, loading]);

  if (loading) return <div>読み込み中...</div>;
  const items = Array.isArray(list) ? list : [];

  return (
    <div>
      <h1>協力業者</h1>
      {user?.role !== 'vendor' && (
        <div className="form-group mb-2" style={{ maxWidth: 300 }}>
          <input type="text" placeholder="会社名で検索" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>会社名</th>
              <th>代表者</th>
              <th>TEL</th>
              <th>銀行</th>
              {user?.role !== 'vendor' && <th></th>}
            </tr>
          </thead>
          <tbody>
            {items.map((v) => (
              <tr key={v._id}>
                <td><Link to={`/vendors/${v._id}`}>{v.companyName}</Link></td>
                <td>{v.representativeName}</td>
                <td>{v.tel}</td>
                <td>{v.bankName} {v.bankBranch}</td>
                {user?.role !== 'vendor' && (
                  <td><Link to={`/vendors/${v._id}`} className="btn btn-secondary btn-sm">詳細</Link></td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="mt-2">データがありません</p>}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { 
  User, Mail, Shield, Building2, Calendar, ArrowLeft, 
  ArrowRightLeft, FileText, CheckCircle2, Clock, AlertTriangle, 
  Loader2, ArrowRight
} from "lucide-react";

const statusConfig = {
  pending: { label: "Pending", color: "#f59e0b", bg: "#fef9c3", icon: Clock },
  in_progress: { label: "In Progress", color: "#1769e0", bg: "#dbeafe", icon: Loader2 },
  completed: { label: "Completed", color: "#16a34a", bg: "#dcfce7", icon: CheckCircle2 },
  disputed: { label: "Disputed", color: "#dc2626", bg: "#fee2e2", icon: AlertTriangle },
};

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loadingExtra, setLoadingExtra] = useState(false);
  const role = (localStorage.getItem("role") || "").toLowerCase();
  const isAuthorized = role === "admin" || role === "bank" || role === "auditor";

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
        
        if (isAuthorized || id === localStorage.getItem("userId")) {
          fetchUserData();
        }
      } catch (err) {
        setError(err.response?.data?.detail || "Error fetching user details");
      } finally {
        setLoading(false);
      }
    };

    const fetchUserData = async () => {
      setLoadingExtra(true);
      try {
        const [txRes, docRes] = await Promise.all([
          api.get(`/transactions/?user_id=${id}`),
          api.get(`/documents/?user_id=${id}`)
        ]);
        setTransactions(txRes.data);
        setDocuments(docRes.data);
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoadingExtra(false);
      }
    };

    fetchUser();
  }, [id, isAuthorized]);

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (error) return <div className="card" style={{color: 'red'}}>{error}</div>;
  if (!user) return <div className="card">User not found</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="btn-outline" style={{ padding: '8px' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#111827" }}>User Details</h2>
          <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Viewing information for {user.name}</p>
        </div>
      </div>

      <div className="flex flex-col gap-6" style={{ maxWidth: '1000px' }}>
        <div className="card" style={{ margin: 0 }}>
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
            <div style={{ width: 64, height: 64, borderRadius: 32, background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: '#1769e0', boxShadow: '0 4px 12px rgba(23, 105, 224, 0.15)' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{user.name}</h3>
              <div className="flex gap-2 mt-1">
                <span style={{ 
                  padding: '2px 10px', 
                  background: '#f1f5f9', 
                  borderRadius: '20px', 
                  fontSize: '0.75rem', 
                  fontWeight: 600, 
                  color: '#475569',
                  textTransform: 'capitalize'
                }}>
                  {user.role}
                </span>
                {user.id === parseInt(localStorage.getItem("userId")) && (
                  <span style={{ padding: '2px 10px', background: '#dcfce7', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, color: '#16a34a' }}>You</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-center gap-4">
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #f1f5f9' }}>
                <Mail size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</p>
                <p style={{ fontSize: '1rem', color: '#1e293b', fontWeight: 500 }}>{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #f1f5f9' }}>
                <Building2 size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Organization</p>
                <p style={{ fontSize: '1rem', color: '#1e293b', fontWeight: 500 }}>{user.organization || "No Organization"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #f1f5f9' }}>
                <Shield size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Access Level</p>
                <p style={{ fontSize: '1rem', color: '#1e293b', fontWeight: 500, textTransform: 'capitalize' }}>{user.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #f1f5f9' }}>
                <Calendar size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registration Date</p>
                <p style={{ fontSize: '1rem', color: '#1e293b', fontWeight: 500 }}>{user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* User's Trade History */}
        {(isAuthorized || user.id === parseInt(localStorage.getItem("userId"))) && (
          <>
            <div className="section-grid" style={{ alignItems: 'start' }}>
              {/* Transactions Section */}
              <div className="card" style={{ margin: 0 }}>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <ArrowRightLeft size={18} className="text-indigo-600" />
                    <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Trade History</h3>
                  </div>
                  <span className="badge badge-active" style={{ fontSize: '0.7rem' }}>{transactions.length} total</span>
                </div>
                
                {loadingExtra ? (
                  <div className="flex justify-center py-8"><Loader2 className="animate-spin text-indigo-500" /></div>
                ) : transactions.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                    <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>No trade transactions found for this user.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {transactions.slice(0, 5).map(tx => {
                      const sc = statusConfig[tx.status] || statusConfig.pending;
                      const StatusIcon = sc.icon;
                      return (
                        <div 
                          key={tx.id} 
                          className="flex justify-between items-center p-3 rounded-xl border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/30 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer group"
                          onClick={() => navigate(`/transactions/${tx.id}`)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600">
                              <ArrowRightLeft size={16} />
                            </div>
                            <div>
                              <div className="font-semibold text-sm">#{tx.id} — {Number(tx.amount).toLocaleString()} {tx.currency}</div>
                              <div className="text-xs text-secondary">{new Date(tx.created_at).toLocaleDateString()}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: sc.bg, color: sc.color, fontSize: "0.65rem", fontWeight: 700 }}>
                              {sc.label}
                            </span>
                            <ArrowRight size={14} className="text-slate-300 group-hover:text-indigo-600 transform group-hover:translate-x-1 transition-all" />
                          </div>
                        </div>
                      );
                    })}
                    {transactions.length > 5 && (
                      <button className="btn-outline w-full mt-2" style={{ fontSize: '0.8rem' }} onClick={() => navigate('/transactions')}>View All Transactions</button>
                    )}
                  </div>
                )}
              </div>

              {/* Documents Section */}
              <div className="card" style={{ margin: 0 }}>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-emerald-600" />
                    <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Asset Repository</h3>
                  </div>
                  <span className="badge badge-active" style={{ fontSize: '0.7rem' }}>{documents.length} files</span>
                </div>

                {loadingExtra ? (
                  <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-500" /></div>
                ) : documents.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                    <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>No documents found for this user.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {documents.slice(0, 5).map(doc => (
                      <div 
                        key={doc.id} 
                        className="flex justify-between items-center p-3 rounded-xl border border-transparent hover:border-emerald-100 dark:hover:border-emerald-900/30 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer group"
                        onClick={() => navigate(`/documents/${doc.id}`)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600">
                            <FileText size={16} />
                          </div>
                          <div>
                            <div className="font-semibold text-sm truncate w-32">{doc.doc_type}_{doc.doc_number}</div>
                            <div className="text-xs text-secondary">{new Date(doc.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: 3,
                            padding: "2px 8px", borderRadius: 20, fontSize: "0.65rem", fontWeight: 700,
                            background: doc.status === "Verified" ? "#dcfce7" : "#fef9c3",
                            color: doc.status === "Verified" ? "#16a34a" : "#b45309"
                          }}>
                            {doc.status || "Pending"}
                          </span>
                          <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-600 transform group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    ))}
                    {documents.length > 5 && (
                      <button className="btn-outline w-full mt-2" style={{ fontSize: '0.8rem' }} onClick={() => navigate('/documents')}>View All Documents</button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserDetail;

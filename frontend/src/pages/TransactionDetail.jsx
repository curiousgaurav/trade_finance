import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { ArrowLeft, Clock, CheckCircle2, AlertTriangle, Loader2, FileText, ArrowRightLeft } from "lucide-react";

const STATUS_OPTIONS = ["pending", "in_progress", "completed", "disputed"];

const statusConfig = {
  pending: { label: "Pending", color: "#f59e0b", bg: "#fef9c3", icon: Clock },
  in_progress: { label: "In Progress", color: "#1769e0", bg: "#dbeafe", icon: Loader2 },
  completed: { label: "Completed", color: "#16a34a", bg: "#dcfce7", icon: CheckCircle2 },
  disputed: { label: "Disputed", color: "#dc2626", bg: "#fee2e2", icon: AlertTriangle },
};

export default function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tx, setTx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [message, setMessage] = useState("");
  const [linkedDocs, setLinkedDocs] = useState([]);
  const [users, setUsers] = useState([]);
  const role = (localStorage.getItem("role") || "").toLowerCase();

  useEffect(() => {
    fetchTransaction();
    fetchLinkedDocs();
    fetchUsers();
  }, [id]);

  const fetchTransaction = async () => {
    try {
      const res = await API.get(`/transactions/${id}`);
      setTx(res.data);
      setSelectedStatus(res.data.status);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchLinkedDocs = async () => {
    try {
      const res = await API.get("/documents/");
      const filtered = res.data.filter(doc => doc.transaction_id === parseInt(id));
      setLinkedDocs(filtered);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users/");
      setUsers(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    setMessage("");
    try {
      await API.put(`/transactions/${id}/status`, { status: selectedStatus });
      setMessage("success");
      fetchTransaction();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: "#6b7280", textAlign: "center" }}>Loading...</div>;
  if (!tx) return <div style={{ padding: 40, color: "#dc2626", textAlign: "center" }}>Transaction not found.</div>;

  const sc = statusConfig[tx.status] || statusConfig.pending;
  const StatusIcon = sc.icon;
  const currentUserId = parseInt(localStorage.getItem("userId"));
  const canEdit = role === "admin" || role === "bank" || currentUserId === tx.buyer_id || currentUserId === tx.seller_id;

  const buyerName = users.find(u => u.id === tx.buyer_id)?.name || `User #${tx.buyer_id}`;
  const sellerName = users.find(u => u.id === tx.seller_id)?.name || `User #${tx.seller_id}`;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate("/transactions")} className="btn-outline" style={{ padding: "8px 12px" }}>
          <ArrowLeft size={16} />
        </button>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#111827" }}>
          Transaction #{tx.id}
        </h2>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 20, background: sc.bg, color: sc.color, fontSize: "0.8rem", fontWeight: 600 }}>
          <StatusIcon size={12} /> {sc.label}
        </span>
      </div>

      {message === "success" && (
        <div style={{ padding: "12px 16px", background: "#dcfce7", color: "#16a34a", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          ✓ Status updated successfully!
        </div>
      )}
      {message && message !== "success" && (
        <div style={{ padding: "12px 16px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          {message}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        {/* Transaction Info */}
        <div className="card" style={{ margin: 0 }}>
          <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 20, fontSize: "1rem" }}>Transaction Details</h3>
          <div className="flex flex-col gap-4">
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
              <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Buyer</span>
              <span style={{ fontWeight: 600, color: "#111827" }}>{buyerName}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
              <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Seller</span>
              <span style={{ fontWeight: 600, color: "#111827" }}>{sellerName}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
              <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Amount</span>
              <span style={{ fontWeight: 700, color: "#111827", fontSize: "1.1rem" }}>{Number(tx.amount).toLocaleString()} {tx.currency}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
              <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Created</span>
              <span style={{ color: "#111827" }}>{new Date(tx.created_at).toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Last Updated</span>
              <span style={{ color: "#111827" }}>{new Date(tx.updated_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Status Update */}
        {canEdit && (
          <div className="card" style={{ margin: 0 }}>
            <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 20, fontSize: "1rem" }}>Update Status</h3>
            <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: 16 }}>Track the progress of this trade from pending to completion.</p>

            {/* Status Flow Visual */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 24 }}>
              {STATUS_OPTIONS.map((s, i) => {
                const conf = statusConfig[s];
                const isActive = tx.status === s;
                const isPast = STATUS_OPTIONS.indexOf(tx.status) >= i;
                return (
                  <React.Fragment key={s}>
                    <div style={{
                      padding: "4px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 600,
                      background: isActive ? conf.bg : isPast ? conf.bg : "#f3f4f6",
                      color: isActive ? conf.color : isPast ? conf.color : "#9ca3af",
                      border: isActive ? `2px solid ${conf.color}` : "2px solid transparent",
                    }}>
                      {conf.label}
                    </div>
                    {i < STATUS_OPTIONS.length - 1 && <div style={{ height: 2, flex: 1, background: isPast && i < STATUS_OPTIONS.indexOf(tx.status) ? "#1769e0" : "#e5e7eb" }} />}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex gap-3">
              <select
                className="input"
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value)}
                style={{ padding: "10px 12px", flex: 1 }}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusConfig[s].label}</option>)}
              </select>
              <button className="btn-primary" onClick={handleStatusUpdate} disabled={updating || selectedStatus === tx.status}>
                {updating ? "Updating..." : "Update"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Linked Documents */}
      <div className="card">
        <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 16, fontSize: "1rem" }}>Linked Documents</h3>
        {linkedDocs.length === 0 ? (
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>No documents are linked to this transaction yet. Upload a document and select this transaction.</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Type</th><th>Status</th><th>Uploaded</th></tr>
              </thead>
              <tbody>
                {linkedDocs.map(doc => (
                  <tr key={doc.id} onClick={() => navigate(`/documents/${doc.id}`)} style={{ cursor: "pointer" }}>
                    <td>
                      <div className="flex items-center gap-2">
                        <FileText size={16} color="#1769e0" />
                        <span style={{ color: "#1769e0", textDecoration: "underline", fontWeight: 500 }}>{doc.file_name || `${doc.doc_type}_${doc.doc_number}`}</span>
                      </div>
                    </td>
                    <td>{doc.doc_type}</td>
                    <td><span className={`badge ${doc.status === "Verified" ? "badge-verified" : "badge-active"}`}>{doc.status || "Pending"}</span></td>
                    <td style={{ color: "#6b7280", fontSize: "0.875rem" }}>{new Date(doc.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

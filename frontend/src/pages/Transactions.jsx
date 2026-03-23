import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { ArrowRightLeft, PlusCircle, Clock, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

const statusConfig = {
  pending: { label: "Pending", color: "#f59e0b", bg: "#fef9c3", icon: Clock },
  in_progress: { label: "In Progress", color: "#1769e0", bg: "#dbeafe", icon: Loader2 },
  completed: { label: "Completed", color: "#16a34a", bg: "#dcfce7", icon: CheckCircle2 },
  disputed: { label: "Disputed", color: "#dc2626", bg: "#fee2e2", icon: AlertTriangle },
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ buyer_id: "", seller_id: "", amount: "", currency: "USD" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const currentUserId = parseInt(localStorage.getItem("userId"));

  useEffect(() => {
    fetchTransactions();
    fetchUsers();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await API.get("/transactions/");
      setTransactions(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      await API.post("/transactions/", {
        buyer_id: parseInt(form.buyer_id),
        seller_id: parseInt(form.seller_id),
        amount: parseFloat(form.amount),
        currency: form.currency,
      });
      setMessage("success");
      setShowForm(false);
      setForm({ buyer_id: "", seller_id: "", amount: "", currency: "USD" });
      fetchTransactions();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Failed to create transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#111827" }}>Trade Transactions</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={18} /> New Transaction
        </button>
      </div>

      {message === "success" && (
        <div style={{ padding: "12px 16px", background: "#dcfce7", color: "#16a34a", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          ✓ Transaction created successfully!
        </div>
      )}
      {message && message !== "success" && (
        <div style={{ padding: "12px 16px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          {message}
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 20, color: "#111827" }}>Create New Trade Transaction</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Buyer</label>
                <select className="input" value={form.buyer_id} onChange={e => setForm({ ...form, buyer_id: e.target.value })} required style={{ padding: "10px 12px" }}>
                  <option value="">Select Buyer</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Seller</label>
                <select className="input" value={form.seller_id} onChange={e => setForm({ ...form, seller_id: e.target.value })} required style={{ padding: "10px 12px" }}>
                  <option value="">Select Seller</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Amount</label>
                <input className="input" type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 50000" required style={{ padding: "10px 12px" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Currency</label>
                <select className="input" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} style={{ padding: "10px 12px" }}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                  <option value="JPY">JPY</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3" style={{ marginTop: 8 }}>
              <button type="submit" className="btn-primary" disabled={submitting} style={{ justifyContent: "center" }}>
                {submitting ? "Creating..." : "Create Transaction"}
              </button>
              <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Buyer</th>
                <th>Seller</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "#6b7280", padding: 32 }}>Loading...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "#6b7280", padding: 32 }}>No transactions found. Create one above.</td></tr>
              ) : transactions.map(tx => {
                const sc = statusConfig[tx.status] || statusConfig.pending;
                const StatusIcon = sc.icon;
                const buyerName = users.find(u => u.id === tx.buyer_id)?.name || `User #${tx.buyer_id}`;
                const sellerName = users.find(u => u.id === tx.seller_id)?.name || `User #${tx.seller_id}`;
                return (
                  <tr key={tx.id} onClick={() => navigate(`/transactions/${tx.id}`)} style={{ cursor: "pointer" }}>
                    <td style={{ fontFamily: "monospace", color: "#6b7280" }}>#{tx.id}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#dbeafe", display: "flex", alignItems: "center", justifyContent: "center", color: "#1769e0", fontWeight: 700, fontSize: "0.8rem" }}>
                          {buyerName.charAt(0).toUpperCase()}
                        </div>
                        <span>{buyerName}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", color: "#16a34a", fontWeight: 700, fontSize: "0.8rem" }}>
                          {sellerName.charAt(0).toUpperCase()}
                        </div>
                        <span>{sellerName}</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: "#111827" }}>
                      {Number(tx.amount).toLocaleString()} {tx.currency}
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 20, background: sc.bg, color: sc.color, fontSize: "0.8rem", fontWeight: 600 }}>
                        <StatusIcon size={12} /> {sc.label}
                      </span>
                    </td>
                    <td style={{ color: "#6b7280", fontSize: "0.875rem" }}>{new Date(tx.created_at).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

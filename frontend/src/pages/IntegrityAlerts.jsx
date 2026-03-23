import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { ShieldAlert, ShieldCheck, RefreshCw, AlertTriangle, FileText, CheckCircle2, XCircle, HelpCircle } from "lucide-react";

export default function IntegrityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [lastRunSummary, setLastRunSummary] = useState(null);
  const [lastRunResults, setLastRunResults] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "";


  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await API.get("/integrity/alerts");
      setAlerts(res.data);
    } catch (e) {
      setError("Failed to load alerts. Make sure you are logged in as Admin or Auditor.");
    } finally {
      setLoading(false);
    }
  };

  const runIntegrityCheck = async () => {
    setRunning(true);
    setError("");
    setLastRunSummary(null);
    setLastRunResults([]);
    try {
      const res = await API.post("/integrity/run");
      setLastRunSummary(res.data.summary);
      setLastRunResults(res.data.results);
      fetchAlerts();
    } catch (e) {
      setError(e.response?.data?.detail || "Integrity check failed. Only Admins and Auditors can run this.");
    } finally {
      setRunning(false);
    }
  };

  const isTamper = (action) =>
    action?.toLowerCase().includes("tamper") ||
    action?.toLowerCase().includes("mismatch") ||
    action?.toLowerCase().includes("missing");

  const statusBadge = (status) => {
    const styles = {
      intact:   { bg: "#dcfce7", color: "#16a34a", label: "✓ Intact" },
      tampered: { bg: "#fee2e2", color: "#dc2626", label: "⚠ Tampered" },
      missing:  { bg: "#fef9c3", color: "#b45309", label: "? Missing" },
      skipped:  { bg: "#f3f4f6", color: "#6b7280", label: "— Skipped" }
    };
    const s = styles[status] || styles.skipped;
    return (
      <span style={{ padding: "3px 10px", borderRadius: 20, background: s.bg, color: s.color, fontSize: "0.78rem", fontWeight: 700 }}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="animate-fade-in" style={{ padding: "32px" }}>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: '-0.025em' }}>Integrity Pulse</h2>
          <p className="text-secondary mt-1">
            Blockchain-backed document verification and tampering detection
          </p>
        </div>
        {(role.toLowerCase() === "auditor" || role.toLowerCase() === "admin") && (
          <button className="btn-primary" onClick={runIntegrityCheck} disabled={running} style={{ borderRadius: '12px', padding: '10px 20px', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)' }}>
            <RefreshCw size={18} className={running ? "animate-spin" : ""} />
            {running ? "Scanning Ledger..." : "Run Integrity Scan"}
          </button>
        )}
      </div>

      {error && (
        <div style={{ padding: "12px 16px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8 }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {lastRunSummary && (
        <div className="card glass-card animate-fade-in" style={{ 
          marginBottom: 32, 
          borderLeft: `6px solid ${lastRunSummary.tampered > 0 ? "#f43f5e" : "#10b981"}`,
          padding: '28px'
        }}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-2 rounded-xl ${lastRunSummary.tampered > 0 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
              {lastRunSummary.tampered > 0 ? <ShieldAlert size={24} /> : <ShieldCheck size={24} />}
            </div>
            <div>
              <h3 style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: '-0.01em' }}>
                {lastRunSummary.tampered > 0 ? "Security Alert: Tampering Detected" : "Ledger Integrity Verified"}
              </h3>
              <p className="text-xs text-secondary">Last scan completed at {new Date().toLocaleTimeString()}</p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
            {[
              { label: "Total Assets", value: lastRunSummary.total, color: "var(--text-primary)", icon: FileText },
              { label: "Verified Intact", value: lastRunSummary.intact, color: "#10b981", icon: ShieldCheck },
              { label: "Compromised", value: lastRunSummary.tampered, color: "#f43f5e", icon: AlertTriangle },
              { label: "Missing In Ledger", value: lastRunSummary.missing, color: "#f59e0b", icon: HelpCircle },
            ].map(item => (
              <div key={item.label} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/50 flex flex-col items-center">
                <div style={{ fontSize: "2rem", fontWeight: 800, color: item.color }}>{item.value}</div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Per-Document Results from last run */}
      {lastRunResults.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 16, fontSize: "1rem" }}>Last Check Results</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Result</th>
                  <th>Stored Hash</th>
                  <th>Current Hash</th>
                </tr>
              </thead>
              <tbody>
                {lastRunResults.map(r => (
                  <tr key={r.doc_id} style={{ background: r.status === "tampered" ? "#fff5f5" : r.status === "missing" ? "#fffbeb" : "transparent" }}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", color: "#1769e0", textDecoration: "underline" }}
                        onClick={() => navigate(`/documents/${r.doc_id}`)}>
                        <FileText size={14} />
                        Doc #{r.doc_id}
                      </div>
                    </td>
                    <td>{statusBadge(r.status)}</td>
                    <td style={{ fontFamily: "monospace", fontSize: "0.78rem", color: "#6b7280" }}>{r.stored_hash || "—"}</td>
                    <td style={{ fontFamily: "monospace", fontSize: "0.78rem", color: r.status === "tampered" ? "#dc2626" : "#6b7280" }}>{r.current_hash || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="stats-grid mb-8">
        <div className="card glass-card stat-card" style={{ borderLeft: "4px solid var(--text-secondary)" }}>
          <div className="stat-label mb-2">Network Log Assets</div>
          <div className="stat-value">{alerts.length}</div>
        </div>
        <div className="card glass-card stat-card" style={{ borderLeft: "4px solid #f43f5e" }}>
          <div className="stat-label mb-2">Total Security Alerts</div>
          <div className="stat-value text-rose-500">{alerts.filter(a => isTamper(a.action)).length}</div>
        </div>
        <div className="card glass-card stat-card" style={{ borderLeft: "4px solid #10b981" }}>
          <div className="stat-label mb-2">Health Verified</div>
          <div className="stat-value text-emerald-500">{alerts.filter(a => !isTamper(a.action)).length}</div>
        </div>
      </div>

      {/* Full Audit Log */}
      <div className="card">
        <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 16, fontSize: "1rem" }}>Audit Log History</h3>
        {loading ? (
          <p style={{ color: "#6b7280", textAlign: "center", padding: 32 }}>Loading...</p>
        ) : alerts.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <ShieldCheck size={28} color="#16a34a" />
            </div>
            <p style={{ color: "#374151", fontWeight: 600, marginBottom: 8 }}>No Checks Run Yet</p>
            <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Click "Run Integrity Check" above to scan all documents.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Message</th>
                  <th>Document</th>
                  <th>Triggered By</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map(alert => {
                  const tampered = isTamper(alert.action);
                  return (
                    <tr key={alert.id} style={{ background: tampered ? "#fff5f5" : "transparent" }}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {tampered ? <ShieldAlert size={15} color="#dc2626" /> : <ShieldCheck size={15} color="#16a34a" />}
                          <span style={{ color: tampered ? "#dc2626" : "#16a34a", fontWeight: 600, fontSize: "0.82rem" }}>
                            {tampered ? "⚠ Alert" : "✓ OK"}
                          </span>
                        </div>
                      </td>
                      <td style={{ fontSize: "0.82rem", color: "#374151", maxWidth: 320 }}>{alert.action}</td>
                      <td>
                        <span style={{ cursor: "pointer", color: "#1769e0", textDecoration: "underline", fontFamily: "monospace", fontSize: "0.82rem" }}
                          onClick={() => navigate(`/documents/${alert.target_id}`)}>
                          #{alert.target_id}
                        </span>
                      </td>
                      <td style={{ color: "#6b7280", fontSize: "0.82rem" }}>{alert.admin_id ? `User #${alert.admin_id}` : "System"}</td>
                      <td style={{ color: "#6b7280", fontSize: "0.82rem" }}>{new Date(alert.created_at).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

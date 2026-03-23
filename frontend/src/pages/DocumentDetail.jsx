import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import Timeline from "../components/Timeline";
import HashBadge from "../components/HashBadge";
import { ArrowLeft, CheckCircle2, Clock, Shield, ShieldCheck, ShieldAlert, FileText, ExternalLink } from "lucide-react";

function DocumentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "";

  const [doc, setDoc] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDoc();
    fetchLedger();
  }, [id]);

  const fetchDoc = async () => {
    try {
      const res = await API.get(`/documents/${id}`);
      setDoc(res.data);
    } catch (e) {
      setError("Document not found or you do not have access.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLedger = async () => {
    try {
      const res = await API.get(`/documents/${id}/ledger`);
      setLedger(res.data);
    } catch (e) {
      // ignore
    }
  };

  const verifyHash = async () => {
    setVerifying(true);
    try {
      const res = await API.post(`/documents/${id}/verify`);
      setVerification(res.data);
    } catch (e) {
      setError("Hash verification failed: " + (e.response?.data?.detail || e.message));
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return (
    <div style={{ padding: 64, textAlign: "center", color: "var(--text-secondary)" }}>
      <div style={{ fontSize: "1.1rem" }}>Loading document…</div>
    </div>
  );

  if (error && !doc) return (
    <div style={{ padding: 64, textAlign: "center" }}>
      <div style={{ color: "#dc2626", fontWeight: 600, marginBottom: 16 }}>{error}</div>
      <button className="btn-outline" onClick={() => navigate("/documents")}>← Back to Documents</button>
    </div>
  );

  const isVerified = verification ? verification.verified : ledger.some(l => l.action === "VERIFIED");

  return (
    <div className="animate-fade-in" style={{ padding: "32px" }}>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate("/documents")}
          className="btn-outline"
          style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: 6 }}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.025em", color: "var(--text-primary)" }}>
            {doc.doc_type} — {doc.doc_number}
          </h2>
          <p className="text-secondary" style={{ marginTop: 4, fontSize: "0.875rem" }}>Document ID #{doc.id}</p>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "6px 16px", borderRadius: 20, fontSize: "0.82rem", fontWeight: 700,
            background: isVerified ? "#dcfce7" : "#fef9c3",
            color: isVerified ? "#16a34a" : "#b45309"
          }}>
            {isVerified ? <CheckCircle2 size={14} /> : <Clock size={14} />}
            {isVerified ? "Verified" : "Pending Verification"}
          </span>
        </div>
      </div>

      {error && (
        <div style={{ padding: "12px 16px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, marginBottom: 20, fontSize: "0.9rem" }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>

        {/* Document Info */}
        <div className="card glass-card" style={{ margin: 0 }}>
          <h3 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 20, color: "var(--text-primary)" }}>Document Details</h3>
          <div className="flex flex-col gap-4">
            {[
              { label: "Document Type", value: doc.doc_type },
              { label: "Document Number", value: doc.doc_number },
              { label: "Issued At", value: doc.issued_at ? new Date(doc.issued_at).toLocaleDateString() : "—" },
              { label: "Uploaded On", value: doc.created_at ? new Date(doc.created_at).toLocaleString() : "—" },
              { label: "Owner ID", value: `User #${doc.owner_id}` },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-color)", paddingBottom: 12 }}>
                <span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>{label}</span>
                <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.875rem" }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Hash */}
          <div style={{ marginTop: 20 }}>
            <div style={{ color: "var(--text-secondary)", fontWeight: 600, fontSize: "0.875rem", marginBottom: 8 }}>SHA-256 Hash</div>
            <div style={{
              background: "#0f172a", padding: "14px 16px", borderRadius: 8,
              color: "#34d399", fontFamily: "monospace", fontSize: "0.78rem", wordBreak: "break-all"
            }}>
              {doc.hash || "—"}
            </div>
          </div>
        </div>

        {/* Verification Panel */}
        <div className="card glass-card" style={{ margin: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)" }}>Hash Integrity Verification</h3>

          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            Verify that the document file on disk matches the SHA-256 hash recorded in the blockchain ledger. Any mismatch indicates the file has been tampered with.
          </p>

          {role.toLowerCase() === "auditor" && (
            <button
              onClick={verifyHash}
              disabled={verifying}
              className="btn-primary"
              style={{ justifyContent: "center", padding: "12px", borderRadius: 12, fontWeight: 700 }}
            >
              {verifying ? (
                <>Verifying…</>
              ) : (
                <><Shield size={16} /> Verify Hash Integrity</>
              )}
            </button>
          )}

          {verification && (
            <div style={{
              padding: "20px", borderRadius: 12,
              background: verification.verified ? "rgba(16,185,129,0.08)" : "rgba(244,63,94,0.08)",
              border: `1px solid ${verification.verified ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)"}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                {verification.verified
                  ? <ShieldCheck size={22} color="#10b981" />
                  : <ShieldAlert size={22} color="#f43f5e" />
                }
                <span style={{ fontWeight: 800, fontSize: "1rem", color: verification.verified ? "#10b981" : "#f43f5e" }}>
                  {verification.verified ? "INTEGRITY VERIFIED ✓" : "INTEGRITY FAILED ✗"}
                </span>
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 6 }}>
                <div>Stored Hash: <span style={{ fontFamily: "monospace", color: "var(--text-primary)" }}>{verification.stored_hash?.substring(0, 24)}…</span></div>
                <div>Current Hash: <span style={{ fontFamily: "monospace", color: verification.verified ? "#10b981" : "#f43f5e" }}>{verification.current_hash?.substring(0, 24)}…</span></div>
              </div>
            </div>
          )}

          {!verification && isVerified && (
            <div style={{ padding: "16px", borderRadius: 12, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#10b981", fontWeight: 700 }}>
                <ShieldCheck size={18} /> Previously verified by an auditor
              </div>
            </div>
          )}

          {/* File Preview Link */}
          {doc.file_url && (
            <a
              href={`http://localhost:8000${doc.file_url}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--color-primary)", fontWeight: 600, fontSize: "0.875rem", textDecoration: "none" }}
            >
              <ExternalLink size={16} /> Open File in New Tab
            </a>
          )}
        </div>
      </div>

      {/* Document Preview */}
      {doc.file_url && (
        <div className="card glass-card" style={{ margin: "0 0 24px", padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: 8 }}>
            <FileText size={16} color="var(--text-secondary)" />
            <h3 style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.95rem" }}>Document Preview</h3>
          </div>
          <iframe
            src={`http://localhost:8000${doc.file_url}`}
            width="100%"
            height="480"
            style={{ border: "none", display: "block", background: "#f8fafc" }}
            title="Document Preview"
          />
        </div>
      )}

      {/* Ledger Timeline */}
      <div className="card glass-card" style={{ margin: 0 }}>
        <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: 20 }}>Ledger Timeline</h3>
        {ledger.length === 0 ? (
          <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: 24 }}>No ledger entries yet.</p>
        ) : (
          <Timeline entries={ledger} />
        )}
      </div>
    </div>
  );
}

export default DocumentDetail;

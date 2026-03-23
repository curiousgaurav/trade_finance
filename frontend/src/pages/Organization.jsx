import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Building2, PlusCircle, Globe, Users, CheckCircle2 } from "lucide-react";

const ORG_TYPES = ["Bank", "Exporter", "Importer", "Auditor", "Broker", "Insurance"];

const typeColors = {
  Bank: { bg: "#dbeafe", color: "#1d4ed8" },
  Exporter: { bg: "#dcfce7", color: "#15803d" },
  Importer: { bg: "#fef9c3", color: "#a16207" },
  Auditor: { bg: "#ede9fe", color: "#7c3aed" },
  Broker: { bg: "#ffedd5", color: "#c2410c" },
  Insurance: { bg: "#fce7f3", color: "#be185d" },
};

const Organization = () => {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({ name: "", type: "Bank", country: "" });
  const role = localStorage.getItem("role") || "";
  const isAdmin = role.toLowerCase() === "admin";

  useEffect(() => { fetchOrgs(); }, []);

  const fetchOrgs = async () => {
    setLoading(true);
    try {
      const res = await api.get("/organization/");
      setOrgs(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      await api.post("/organization/", formData);
      setMessage("success");
      setShowForm(false);
      setFormData({ name: "", type: "Bank", country: "" });
      fetchOrgs();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Failed to create organization.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#111827" }}>Organizations</h2>
          <p style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: 4 }}>Manage registered trade finance organizations</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            <PlusCircle size={18} /> {showForm ? "Cancel" : "Add Organization"}
          </button>
        )}
      </div>

      {message === "success" && (
        <div style={{ padding: "12px 16px", background: "#dcfce7", color: "#16a34a", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          ✓ Organization created successfully!
        </div>
      )}
      {message && message !== "success" && (
        <div style={{ padding: "12px 16px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, marginBottom: 16, fontSize: "0.9rem" }}>
          {message}
        </div>
      )}

      {/* Create Form */}
      {showForm && isAdmin && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, color: "#111827", marginBottom: 20, fontSize: "1rem" }}>New Organization</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Organization Name</label>
                <input
                  className="input"
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Global Trade Bank"
                  required
                  style={{ padding: "10px 12px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Type</label>
                <select
                  className="input"
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  style={{ padding: "10px 12px" }}
                >
                  {ORG_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 500, fontSize: "0.875rem", color: "#374151" }}>Country</label>
                <input
                  className="input"
                  type="text"
                  value={formData.country}
                  onChange={e => setFormData({ ...formData, country: e.target.value })}
                  placeholder="e.g. India"
                  required
                  style={{ padding: "10px 12px" }}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={submitting} style={{ justifyContent: "center" }}>
                {submitting ? "Creating..." : "Create Organization"}
              </button>
              <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <div className="stat-card" style={{ borderLeft: "4px solid #1769e0" }}>
          <div className="stat-label">Total Organizations</div>
          <div className="stat-value">{orgs.length}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #16a34a" }}>
          <div className="stat-label">Banks</div>
          <div className="stat-value">{orgs.filter(o => o.type === "Bank").length}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #7c3aed" }}>
          <div className="stat-label">Types Registered</div>
          <div className="stat-value">{new Set(orgs.map(o => o.type)).size}</div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Type</th>
                <th>Country</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: "center", color: "#6b7280", padding: 32 }}>Loading...</td></tr>
              ) : orgs.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: "center", color: "#6b7280", padding: 40 }}>No organizations yet. Add one above.</td></tr>
              ) : orgs.map((org) => {
                const typeStyle = typeColors[org.type] || { bg: "#f3f4f6", color: "#374151" };
                return (
                  <tr key={org.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: typeStyle.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Building2 size={18} color={typeStyle.color} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: "#111827" }}>{org.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "#9ca3af" }}>ID #{org.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ padding: "4px 10px", borderRadius: 20, background: typeStyle.bg, color: typeStyle.color, fontSize: "0.78rem", fontWeight: 600 }}>
                        {org.type}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2" style={{ color: "#374151", fontSize: "0.875rem" }}>
                        <Globe size={14} color="#9ca3af" />
                        {org.country || "—"}
                      </div>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 20, background: "#dcfce7", color: "#16a34a", fontSize: "0.78rem", fontWeight: 600 }}>
                        <CheckCircle2 size={12} /> Active
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Organization;
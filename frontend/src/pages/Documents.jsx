import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Search, Filter, Calendar, FileText, Upload, CheckCircle2, Clock, Building2, User as UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

const DOC_TYPES = ["LOC", "INVOICE", "BILL_OF_LADING", "PO", "COO", "INSURANCE_CERT"];

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem("role") || "";
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    let filtered = documents;
    if (searchTerm) {
      filtered = filtered.filter(
        (doc) =>
          doc.doc_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.doc_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterType) {
      filtered = filtered.filter((doc) => doc.doc_type === filterType);
    }
    setFilteredDocs(filtered);
  }, [documents, searchTerm, filterType]);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await API.get("/documents/");
      setDocuments(res.data);
      setFilteredDocs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: "32px" }}>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: '-0.025em' }}>Asset Repository</h2>
          <p className="text-secondary mt-1">Immutable ledger-backed trade document management</p>
        </div>
        {role.toLowerCase() !== "auditor" && (
          <button className="btn-primary" onClick={() => navigate('/upload')} style={{ borderRadius: '12px', padding: '10px 24px', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)' }}>
            <Upload size={18} /> Upload New Asset
          </button>
        )}
      </div>

      <div className="card glass-card mb-8">
        <div className="flex justify-between items-center">
          <div className="flex gap-4 items-center">
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} className="text-slate-400" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search by ID or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
                style={{ paddingLeft: 42, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '12px' }}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-slate-400" />
              <select
                className="input"
                style={{ width: 180, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '8px 12px' }}
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
              >
                <option value="">All Types</option>
                {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            {(searchTerm || filterType) && (
              <button 
                className="text-xs font-bold text-indigo-500 hover:text-indigo-400 transition-colors uppercase letter-spacing-wide" 
                onClick={() => { setSearchTerm(""); setFilterType(""); }}
              >
                Reset Filters
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50">
             <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
             <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)" }}>{filteredDocs.length} Total Assets</span>
          </div>
        </div>
      </div>

      <div className="card glass-card overflow-hidden">

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Document Name</th>
                <th>Organization / Uploader</th>
                <th>Hash</th>
                <th>Uploaded</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: "center", color: "#6b7280", padding: 32 }}>Loading...</td></tr>
              ) : filteredDocs.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", color: "#6b7280", padding: 32 }}>No documents found.</td></tr>
              ) : filteredDocs.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => navigate(`/documents/${doc.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div style={{ width: 32, height: 32, background: '#eff6ff', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1769e0' }}>
                        <FileText size={16} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: "#111827", fontSize: '0.9rem' }}>
                          {doc.doc_type}_{doc.doc_number}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#6b7280" }}>ID #{doc.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#374151", fontWeight: 500, fontSize: '0.875rem' }}>
                        <Building2 size={14} color="#9ca3af" />
                        {doc.organization_name || "Self / Independent"}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6b7280", fontSize: "0.78rem" }}>
                        <UserIcon size={14} color="#9ca3af" />
                        {doc.owner_name || `User #${doc.owner_id}`}
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#6b7280' }}>
                    {doc.hash ? doc.hash.substring(0, 10) + "..." : "—"}
                  </td>
                  <td style={{ color: "var(--text-secondary)", fontSize: "0.875rem", fontWeight: 500 }}>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {new Date(doc.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "4px 12px", borderRadius: 20, fontSize: "0.75rem", fontWeight: 700,
                      background: doc.status === "Verified" ? "#dcfce7" : "#fef9c3",
                      color: doc.status === "Verified" ? "#16a34a" : "#b45309"
                    }}>
                      {doc.status === "Verified" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {doc.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Documents;
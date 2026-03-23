import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { ShieldAlert, FileText, Upload, Calendar, Building2, Link as LinkIcon } from "lucide-react";


const DocumentUpload = ({ userRole }) => {

  // Normalize role to lowercase
  const role = userRole ? userRole.toLowerCase() : "";
  const navigate = useNavigate();

  const ALL_DOC_TYPES = [
      "LOC",
      "INVOICE",
      "BILL_OF_LADING",
      "PO",
      "COO",
      "INSURANCE_CERT"
  ];

  // Role-based document permissions
  const allowedDocTypes = {
    corporate: ALL_DOC_TYPES,
    bank: ALL_DOC_TYPES,
    user: ALL_DOC_TYPES,
    admin: ALL_DOC_TYPES,
    auditor: [] // auditors cannot upload
  };

  const userAllowedTypes = allowedDocTypes[role] || [];

  const [formData, setFormData] = useState({
    doc_type: userAllowedTypes[0] || "",
    doc_number: "",
    issued_at: new Date().toISOString(),
    transaction_id: ""
  });

  const [transactions, setTransactions] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("/transactions/");
        setTransactions(res.data.filter(t => t.status !== 'completed' && t.status !== 'disputed'));
      } catch (e) {
        // silently fail if no transactions exist
      }
    };
    const fetchOrganizations = async () => {
      try {
        const res = await api.get("/organization/");
        setOrganizations(res.data);
      } catch (e) {
        // silently fail
      }
    };
    fetchTransactions();
    fetchOrganizations();
  }, []);

  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "issued_at") {
      // Convert datetime-local format back to ISO format
      const dateTime = value ? new Date(value) : new Date();
      setFormData({
        ...formData,
        [name]: dateTime.toISOString()
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a file.");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("doc_type", formData.doc_type);
    uploadData.append("doc_number", formData.doc_number);
    uploadData.append("issued_at", formData.issued_at);
    if (formData.transaction_id) {
      uploadData.append("transaction_id", formData.transaction_id);
    }

    try {
      await api.post("/documents/upload", uploadData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setMessage("Document uploaded successfully!");

      setFormData({
        doc_type: userAllowedTypes[0] || "",
        doc_number: "",
        issued_at: new Date().toISOString(),
        transaction_id: ""
      });

      setFile(null);

      // Redirect to documents page after success
      setTimeout(() => {
        navigate("/documents");
      }, 1500);

    } catch (error) {
      let errorMsg = "Upload failed. Please try again.";
      
      console.error("Full error response:", error.response?.data);
      
      // Handle Pydantic validation errors (array of objects)
      if (Array.isArray(error.response?.data)) {
        errorMsg = error.response.data
          .map(err => `${err.loc?.join(".")}: ${err.msg}`)
          .join("; ");
      }
      // Handle single detail error (string or object)
      else if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (typeof detail === "string") {
          errorMsg = detail;
        } else if (Array.isArray(detail)) {
          errorMsg = detail
            .map(err => `${err.loc?.join(".")}: ${err.msg}`)
            .join("; ");
        } else {
          errorMsg = JSON.stringify(detail);
        }
      }
      // Handle generic error messages
      else if (error.message) {
        errorMsg = error.message;
      }
      
      setMessage(errorMsg);
      console.error("Upload error:", error);
    }
  };

  if (userAllowedTypes.length === 0) {
    return (
      <div className="card glass-card animate-fade-in" style={{ maxWidth: '640px', margin: '40px auto', textAlign: 'center', padding: '40px' }}>
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
           <ShieldAlert size={32} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Access Restricted</h2>
        <p style={{ marginTop: 12, color: 'var(--text-secondary)' }}>You do not have the necessary permissions to upload assets to the ledger.</p>
        <button className="btn-outline mt-8" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="card glass-card animate-fade-in" style={{ maxWidth: '640px', margin: '40px auto', padding: '32px' }}>
      <div className="mb-8">
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
          Upload New Asset
        </h2>
        <p className="text-secondary mt-1">Submit high-integrity trade documentation to the blockchain ledger</p>
      </div>

      {message && (
        <div style={{ 
          padding: '16px', 
          background: message.toLowerCase().includes('success') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)', 
          color: message.toLowerCase().includes('success') ? '#10b981' : '#f43f5e', 
          border: `1px solid ${message.toLowerCase().includes('success') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)'}`,
          borderRadius: '12px', 
          marginBottom: '24px', 
          fontSize: '0.9rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div className={`w-2 h-2 rounded-full ${message.toLowerCase().includes('success') ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>Document Name/Number</label>
          <input
            className="input"
            type="text"
            name="doc_number"
            value={formData.doc_number}
            onChange={handleChange}
            placeholder="e.g. Invoice_01"
            required
            style={{ padding: '12px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>Document Type</label>
          <select
            name="doc_type"
            value={formData.doc_type}
            onChange={handleChange}
            className="input"
            style={{ padding: '12px' }}
          >
             {userAllowedTypes.map((type) => (
               <option key={type} value={type}>{type}</option>
             ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>Organization</label>
          <select
            name="organization_id"
            value={formData.organization_id || ""}
            onChange={handleChange}
            className="input"
            style={{ padding: '12px' }}
          >
            <option value="">Select Organization</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
        </div>

        {transactions.length > 0 && (
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>
              Link to Trade Transaction (Optional)
            </label>
            <select
              name="transaction_id"
              value={formData.transaction_id}
              onChange={handleChange}
              className="input"
              style={{ padding: '12px' }}
            >
              <option value="">— None —</option>
              {transactions.map(t => (
                <option key={t.id} value={t.id}>
                  #{t.id} — {Number(t.amount).toLocaleString()} {t.currency} ({t.status})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>File (Trade ID/Document)</label>
          <input
            className="input"
            type="file"
            onChange={handleFileChange}
            required
            style={{ padding: '10px', background: '#f9fafb' }}
          />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: '24px', justifyContent: 'center', padding: '14px', fontSize: '1rem', borderRadius: '12px', fontWeight: 700, boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)' }}>
          Securely Upload Asset
        </button>

      </form>
    </div>
  );
};

export default DocumentUpload;
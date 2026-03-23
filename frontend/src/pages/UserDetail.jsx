import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { User, Mail, Shield, Building2, Calendar, ArrowLeft } from "lucide-react";

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Error fetching user details");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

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

      <div className="card" style={{ maxWidth: '600px' }}>
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
          <div style={{ width: 64, height: 64, borderRadius: 32, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: '#1769e0' }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{user.name}</h3>
            <span style={{ 
              display: 'inline-block', 
              marginTop: '4px',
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
          </div>
        </div>

        <div className="grid gap-6">
          <div className="flex items-center gap-4">
            <div style={{ width: 40, height: 40, borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <Mail size={20} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Email Address</p>
              <p style={{ fontSize: '1rem', color: '#1e293b' }}>{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div style={{ width: 40, height: 40, borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <Shield size={20} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Account Role</p>
              <p style={{ fontSize: '1rem', color: '#1e293b', textTransform: 'capitalize' }}>{user.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div style={{ width: 40, height: 40, borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <Building2 size={20} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Organization</p>
              <p style={{ fontSize: '1rem', color: '#1e293b' }}>{user.organization || "No Organization"}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div style={{ width: 40, height: 40, borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <Calendar size={20} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Joined Date</p>
              <p style={{ fontSize: '1rem', color: '#1e293b' }}>{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;

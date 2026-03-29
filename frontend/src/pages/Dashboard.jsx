import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { CheckCircle2, BarChart3, Activity, FileText, Blocks, Building2, Users, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState({
    name: "User",
    role: "User",
    organization: "Unknown"
  });
  const [recentDocs, setRecentDocs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [riskScore, setRiskScore] = useState(null);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await API.get("/users/me");
        setUserInfo({
          name: response.data.name,
          role: response.data.role,
          organization: response.data.organization
        });
      } catch (error) {
        setUserInfo({
          name: localStorage.getItem("user") || "User",
          role: localStorage.getItem("role") || "User",
          organization: localStorage.getItem("organization") || "Unknown"
        });
      }
    };
    
    const fetchRecentDocs = async () => {
      try {
        const response = await API.get("/documents");
        // Get the top 3 most recent
        setRecentDocs(response.data.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch recent docs");
      }
    };

    const fetchAnalytics = async () => {
      try {
        const response = await API.get("/api/analytics/dashboard");
        setAnalytics(response.data);
      } catch (error) {
        console.error("Failed to fetch analytics", error);
      }
    };

    const fetchRiskScore = async () => {
      try {
        const response = await API.get("/api/analytics/risk-score/me");
        setRiskScore(response.data);
      } catch (error) {
        console.error("Failed to fetch risk score", error);
      }
    };

    fetchUserInfo();
    fetchRecentDocs();
    fetchAnalytics();
    fetchRiskScore();
    
    // Poll for dynamic updates every 5 seconds
    const intervalId = setInterval(() => {
      fetchRecentDocs();
      fetchAnalytics();
      fetchRiskScore();
    }, 5000);
    
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div>
      <div className="stats-grid">
        <div className="card glass-card stat-card" style={{ cursor: 'pointer' }}>
          <div className="flex justify-between items-center mb-4">
            <span className="stat-label">Total Documents</span>
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
              <FileText size={20} />
            </div>
          </div>
          <div className="stat-value">
            {analytics?.metrics?.total_documents || 0}
            <div className="live-pulse-indicator ml-2" title="Live Updates Active"></div>
          </div>
        </div>
        
        <div className="card glass-card stat-card" style={{ cursor: 'pointer' }}>
          <div className="flex justify-between items-center mb-4">
            <span className="stat-label">Ledger Blocks</span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
              <Blocks size={20} />
            </div>
          </div>
          <div className="stat-value">
            {analytics?.metrics?.total_transactions || 0}
          </div>
        </div>

        <div className="card glass-card stat-card" style={{ cursor: 'pointer' }}>
          <div className="flex justify-between items-center mb-4">
            <span className="stat-label">Organizations</span>
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <Building2 size={20} />
            </div>
          </div>
          <div className="stat-value">
            {analytics?.metrics?.total_organizations || 0}
          </div>
        </div>

        <div className="card glass-card stat-card" style={{ cursor: 'pointer' }}>
          <div className="flex justify-between items-center mb-4">
            <span className="stat-label">Network Actors</span>
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <Users size={20} />
            </div>
          </div>
          <div className="stat-value">
            {analytics?.metrics?.active_users || 0}
          </div>
        </div>

        {userInfo.role?.toLowerCase() === 'user' && (
        <div className="card glass-card stat-card" style={{ 
          background: 'linear-gradient(135deg, #1e293b, #0f172a)', 
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)' 
        }}>
          <div className="flex justify-between items-center mb-4">
            <span className="stat-label" style={{ color: 'rgba(255,255,255,0.7)' }}>My Trust Rating</span>
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300">
              <BarChart3 size={20} />
            </div>
          </div>
          <div className="stat-value flex flex-col items-start gap-1">
            <div className="flex gap-1" style={{ color: '#fbbf24' }}>
              {[...Array(5)].map((_, i) => (
                <span key={i} style={{ 
                  fontSize: '1.25rem', 
                  opacity: i < Math.round((riskScore?.score || 50) / 20) ? 1 : 0.2 
                }}>★</span>
              ))}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
              {riskScore?.score?.toFixed(1) || "85.0"} / 100
            </span>
          </div>
          <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginTop: '8px', fontStyle: 'italic' }}>
            {riskScore?.rationale || "Calculating your platform trustworthiness..."}
          </div>
        </div>
        )}
      </div>

      <div className="section-grid" style={{alignItems: 'start'}}>
        <div className="card glass-card" style={{ margin: 0 }}>
          <div className="flex justify-between items-center mb-6">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Ledger Events</h3>
            <button className="btn-outline" style={{ fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => navigate('/explorer')}>View All</button>
          </div>
          <div className="flex flex-col gap-3">
            {analytics?.recent_events?.length > 0 ? (
              analytics.recent_events.map((event, idx) => (
                <div key={event.id || idx} className="flex justify-between items-center group p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Activity size={18} />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{event.title}</div>
                      <div className="text-xs text-secondary truncate w-48 font-mono">{event.hash}</div>
                    </div>
                  </div>
                  <div className="text-xs text-secondary">
                    {event.created_at ? new Date(event.created_at).toLocaleTimeString() : 'N/A'}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-secondary text-sm">No recent events found.</p>
            )}
          </div>
        </div>

        <div className="card glass-card" style={{ margin: 0 }}>
          <div className="flex justify-between items-center mb-6">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Latest Documents</h3>
            <button className="btn-outline" style={{ fontSize: '0.75rem', padding: '4px 8px' }} onClick={() => navigate('/documents')}>Manage</button>
          </div>
          <div className="flex flex-col gap-3">
            {recentDocs.length > 0 ? recentDocs.map(doc => (
              <div 
                key={doc.id} 
                className="flex justify-between items-center p-3 rounded-xl border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/30 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all cursor-pointer group"
                onClick={() => navigate(`/documents/${doc.id}`)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <FileText size={18} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm group-hover:text-indigo-600 transition-colors">{doc.file_name || `${doc.doc_type}_${doc.doc_number}`}</div>
                    <div className="text-xs text-secondary font-mono">{doc.hash ? `${doc.hash.substring(0, 10)}...` : 'N/A'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${doc.status === 'Verified' ? 'badge-verified' : 'badge-active'}`} style={{ fontSize: '0.7rem' }}>{doc.status || "Pending"}</span>
                  <ArrowRight size={14} className="text-slate-300 group-hover:text-indigo-600 transform group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            )) : (
              <p className="text-secondary text-sm">No documents found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
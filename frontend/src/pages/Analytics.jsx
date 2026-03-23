import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { DownloadCloud, RefreshCw, AlertTriangle, ShieldCheck } from "lucide-react";

import API from "../services/api";

export default function Analytics() {
  const [metrics, setMetrics] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [riskScores, setRiskScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllRisk, setShowAllRisk] = useState(false);
  const displayedRiskScores = showAllRisk ? riskScores : riskScores.slice(0, 3);

  const fetchDashboardData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const dbRes = await API.get("/api/analytics/dashboard");
      setMetrics(dbRes.data.metrics);
      setChartData(dbRes.data.volume_chart);

      const riskRes = await API.get("/api/analytics/risk-scores");
      setRiskScores(riskRes.data);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(true);
    const interval = setInterval(() => {
      fetchDashboardData(false);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleExportCSV = async () => {
    try {
      const response = await API.get("/api/analytics/export/csv", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "transactions_export.csv");
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await API.get("/api/analytics/export/pdf", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "compliance_report.pdf");
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error exporting PDF:", error);
    }
  };

  if (loading) {
    return (
      <div className="page-header" style={{ justifyContent: "center", alignItems: "center", height: "100%" }}>
        <RefreshCw className="animate-spin" size={32} />
        <span style={{ marginLeft: "10px" }}>Loading Analytics...</span>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: "32px" }}>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.025em' }}>Risk & Analytics</h2>
          <p className="text-secondary mt-1">Real-time counterparty intelligence and trade monitoring</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchDashboardData} className="btn-outline" style={{ borderRadius: '10px' }}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={handleExportCSV} className="btn-primary" style={{ borderRadius: '10px' }}>
            <DownloadCloud size={16} /> Export CSV
          </button>
          <button onClick={handleExportPDF} className="btn-primary" style={{ borderRadius: '10px', background: 'var(--color-accent)' }}>
            <DownloadCloud size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div className="card glass-card flex gap-6 items-center flex-wrap" style={{ padding: '16px 24px' }}>
        <div className="flex items-center gap-2">
          <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Filters</span>
        </div>
        <select className="input" style={{ width: "auto", minWidth: '160px', padding: '8px 12px' }}>
          <option>All Dates</option>
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
        </select>
        <select className="input" style={{ width: "auto", minWidth: '180px', padding: '8px 12px' }}>
          <option>All Organizations</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="card glass-card stat-card">
          <div className="stat-label mb-2">Total Volume</div>
          <div className="stat-value text-indigo-600">
            ${metrics?.total_volume?.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-secondary">
            <span className="text-emerald-500 font-bold">↑ 12%</span> vs last month
          </div>
        </div>
        <div className="card glass-card stat-card">
          <div className="stat-label mb-2">Total Transactions</div>
          <div className="stat-value">{metrics?.total_transactions}</div>
          <div className="mt-2 text-xs text-secondary">Across the ledger</div>
        </div>
        <div className="card glass-card stat-card">
          <div className="stat-label mb-2">Compliance Rate</div>
          <div className="stat-value">{(metrics?.completed_transactions / metrics?.total_transactions * 100 || 0).toFixed(1)}%</div>
          <div className="mt-2 text-xs text-secondary">Successful settlement</div>
        </div>
        <div className="card glass-card stat-card">
          <div className="stat-label mb-2">Active Documents</div>
          <div className="stat-value">{metrics?.total_documents}</div>
          <div className="mt-2 text-xs text-secondary">Tracked and verified</div>
        </div>
      </div>

      <div className="section-grid">
        <div className="card glass-card">
          <h3 className="mb-6" style={{ fontSize: '1.1rem', fontWeight: 700 }}>Trade Volume Trend</h3>
          <div style={{ height: "320px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="var(--color-primary)" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: 'var(--color-primary)', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6, strokeWidth: 0 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card glass-card">
          <div className="flex justify-between items-center mb-6">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Risk Intensity Profile</h3>
            {riskScores.length > 3 && (
              <button 
                onClick={() => setShowAllRisk(!showAllRisk)}
                className="text-xs font-bold text-indigo-500 hover:text-indigo-400 transition-colors uppercase letter-spacing-wide"
              >
                {showAllRisk ? "Show Top 3" : `View All (${riskScores.length})`}
              </button>
            )}
          </div>
          {riskScores.length === 0 ? (
            <div className="text-secondary text-center py-10">No risk data available</div>
          ) : (
            <div className="flex flex-col gap-6">
              {displayedRiskScores.map((score) => {
                const isHigh = score.score >= 70;
                const isMid = score.score >= 40 && score.score < 70;
                const colorClass = isHigh ? "text-emerald-500" : isMid ? "text-amber-500" : "text-rose-500";
                const bgClass = isHigh ? "bg-emerald-500" : isMid ? "bg-amber-500" : "bg-rose-500";
                
                return (
                  <div key={score.id} className="group">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${bgClass}`}></div>
                        <span className="font-bold text-sm">{score.user_name}</span>
                      </div>
                      <span className={`text-xs font-bold ${colorClass}`}>{score.score.toFixed(1)}/100</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${bgClass} transition-all duration-1000 ease-out`} 
                        style={{ width: `${score.score}%`, opacity: 0.8 }}
                      ></div>
                    </div>
                    <div className="mt-1 text-[10px] text-secondary opacity-0 group-hover:opacity-100 transition-opacity">
                      {score.rationale}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

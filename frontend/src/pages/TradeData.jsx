import React, { useEffect, useState } from "react";
import API from "../services/api";
import {
  Globe, TrendingUp, BarChart2, AlertTriangle, RefreshCw,
  DollarSign, ArrowUpRight, ArrowDownRight, Activity, ShieldAlert
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

const SOURCE_COLORS = {
  UNCTAD: "#6366f1",
  WTO: "#10b981",
  BIS: "#f59e0b",
};

const PIE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#38bdf8", "#a78bfa"];

export default function TradeData() {
  const [unctad, setUnctad] = useState(null);
  const [wto, setWto] = useState(null);
  const [bis, setBis] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [u, w, b, s] = await Promise.all([
        API.get("/api/trade-data/unctad"),
        API.get("/api/trade-data/wto"),
        API.get("/api/trade-data/bis"),
        API.get("/api/trade-data/summary"),
      ]);
      setUnctad(u.data);
      setWto(w.data);
      setBis(b.data);
      setSummary(s.data);
    } catch (e) {
      setError("Failed to load trade data. " + (e.response?.data?.detail || e.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: 16 }}>
      <RefreshCw className="animate-spin" size={32} color="var(--color-primary)" />
      <span style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>Fetching external trade data…</span>
    </div>
  );

  if (error) return (
    <div style={{ padding: 48, textAlign: "center" }}>
      <ShieldAlert size={40} color="#f43f5e" style={{ margin: "0 auto 16px" }} />
      <p style={{ color: "#dc2626", fontWeight: 600 }}>{error}</p>
      <button className="btn-primary" onClick={fetchAll} style={{ marginTop: 16 }}>Retry</button>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ padding: "32px" }}>

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.025em" }}>External Trade Data</h2>
          <p className="text-secondary mt-1">Live feed from UNCTAD · WTO Trade Stats · BIS Data</p>
        </div>
        <div className="flex gap-3">
          {["UNCTAD", "WTO", "BIS"].map(src => (
            <span key={src} style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "6px 14px", borderRadius: 20, fontSize: "0.78rem", fontWeight: 700,
              background: `${SOURCE_COLORS[src]}18`, color: SOURCE_COLORS[src],
              border: `1px solid ${SOURCE_COLORS[src]}40`
            }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: SOURCE_COLORS[src], display: "inline-block" }} />
              {src}
            </span>
          ))}
          <button className="btn-outline" onClick={fetchAll} style={{ borderRadius: 10 }}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      {summary && (
        <div className="stats-grid mb-8">
          {[
            { label: "Global Exports", value: `$${(summary.global_exports_usd_bn / 1000).toFixed(1)}T`, sub: "Merchandise trade", icon: DollarSign, color: SOURCE_COLORS.UNCTAD },
            { label: "Trade Growth", value: `${summary.trade_growth_pct > 0 ? "+" : ""}${summary.trade_growth_pct}%`, sub: "Year-over-year", icon: TrendingUp, color: summary.trade_growth_pct >= 0 ? "#10b981" : "#f43f5e" },
            { label: "Trade Finance Outstanding", value: `$${(summary.trade_finance_outstanding_usd_bn / 1000).toFixed(2)}T`, sub: "Letter of credit + collections", icon: Activity, color: SOURCE_COLORS.BIS },
            { label: "Finance Gap", value: `$${(summary.trade_finance_gap_usd_bn / 1000).toFixed(1)}T`, sub: "Global unmet demand", icon: AlertTriangle, color: "#f43f5e" },
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="card glass-card stat-card">
              <div className="flex justify-between items-center mb-3">
                <span className="stat-label">{label}</span>
                <div style={{ padding: 8, borderRadius: 10, background: `${color}15`, color }}>
                  <Icon size={20} />
                </div>
              </div>
              <div className="stat-value" style={{ color }}>{value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 6 }}>{sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row 1: UNCTAD Trade Volume Trend + WTO Regional Flows */}
      <div className="section-grid mb-6">

        {/* UNCTAD: Global Trade Trend */}
        <div className="card glass-card">
          <div className="flex items-center gap-2 mb-6">
            <Globe size={18} color={SOURCE_COLORS.UNCTAD} />
            <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Global Merchandise Trade (UNCTAD)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={unctad?.data?.global_merchandise_trade || []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="year" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}T`} />
              <Tooltip formatter={(v) => [`$${v.toLocaleString()}B`, undefined]} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }} />
              <Legend />
              <Line type="monotone" dataKey="exports_usd_bn" name="Exports ($B)" stroke={SOURCE_COLORS.UNCTAD} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="imports_usd_bn" name="Imports ($B)" stroke="#a78bfa" strokeWidth={3} dot={{ r: 4, fill: "#a78bfa" }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* WTO: Regional Trade Flows */}
        <div className="card glass-card">
          <div className="flex items-center gap-2 mb-6">
            <BarChart2 size={18} color={SOURCE_COLORS.WTO} />
            <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Regional Trade Flows (WTO)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={wto?.data?.regional_trade_flows || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
              <XAxis type="number" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}T`} />
              <YAxis type="category" dataKey="region" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
              <Tooltip formatter={(v) => [`$${v.toLocaleString()}B`, undefined]} contentStyle={{ borderRadius: 12, border: "none" }} />
              <Bar dataKey="exports_usd_bn" name="Exports ($B)" fill={SOURCE_COLORS.WTO} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2: BIS Currency Composition Pie + BIS Trade Finance Market */}
      <div className="section-grid mb-6">

        {/* BIS: Trade Finance Market Trend */}
        <div className="card glass-card">
          <div className="flex items-center gap-2 mb-6">
            <Activity size={18} color={SOURCE_COLORS.BIS} />
            <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Trade Finance Market (BIS)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={bis?.data?.trade_finance_market || []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="year" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(1)}T`} />
              <Tooltip formatter={(v) => [`$${v.toLocaleString()}B`, undefined]} contentStyle={{ borderRadius: 12, border: "none" }} />
              <Legend />
              <Bar dataKey="outstanding_credit_usd_bn" name="Outstanding Credit ($B)" fill={SOURCE_COLORS.BIS} radius={[4, 4, 0, 0]} />
              <Bar dataKey="letter_of_credit_usd_bn" name="Letter of Credit ($B)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* BIS: Currency Composition Pie */}
        <div className="card glass-card">
          <div className="flex items-center gap-2 mb-6">
            <DollarSign size={18} color={SOURCE_COLORS.BIS} />
            <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Trade Finance Currency Mix (BIS)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={bis?.data?.currency_composition || []}
                dataKey="share_pct"
                nameKey="currency"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={50}
                label={({ currency, share_pct }) => `${currency} ${share_pct}%`}
                labelLine={true}
              >
                {(bis?.data?.currency_composition || []).map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [`${v}%`, "Share"]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* WTO: Trade Finance Alerts */}
      <div className="card glass-card mb-6">
        <div className="flex items-center gap-2 mb-6">
          <AlertTriangle size={18} color={SOURCE_COLORS.WTO} />
          <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Trade Finance Alerts (WTO)</h3>
        </div>
        <div className="flex flex-col gap-4">
          {(wto?.data?.trade_finance_alerts || []).map(alert => (
            <div key={alert.id} style={{
              padding: "16px 20px", borderRadius: 12,
              background: "var(--bg-main)", border: "1px solid var(--border-color)",
              display: "flex", flexDirection: "column", gap: 8
            }}>
              <div className="flex items-center justify-between">
                <span style={{
                  padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700,
                  background: alert.type === "Trade Dispute" ? "rgba(244,63,94,0.1)" : "rgba(16,185,129,0.1)",
                  color: alert.type === "Trade Dispute" ? "#f43f5e" : "#10b981"
                }}>
                  {alert.type}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{alert.issued}</span>
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--text-primary)", fontWeight: 500 }}>{alert.description}</p>
              <div className="flex gap-2 flex-wrap">
                {alert.affected_sectors.map(s => (
                  <span key={s} style={{ padding: "2px 8px", borderRadius: 6, background: "var(--bg-card)", border: "1px solid var(--border-color)", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BIS: Key Risk Indicators */}
      <div className="card glass-card">
        <div className="flex items-center gap-2 mb-6">
          <Activity size={18} color={SOURCE_COLORS.BIS} />
          <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Key Risk Indicators (BIS)</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Value</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {(bis?.data?.key_risk_indicators || []).map(kri => {
                const trendColor = kri.trend === "improving" || kri.trend === "increasing" ? "#10b981" : kri.trend === "declining" ? "#f43f5e" : "#f59e0b";
                const TrendIcon = kri.trend === "improving" || kri.trend === "increasing" ? ArrowUpRight : kri.trend === "declining" ? ArrowDownRight : Activity;
                return (
                  <tr key={kri.indicator}>
                    <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{kri.indicator}</td>
                    <td style={{ fontFamily: "monospace", fontWeight: 700, color: "var(--text-primary)" }}>{kri.value}</td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: trendColor, fontWeight: 600, fontSize: "0.82rem" }}>
                        <TrendIcon size={14} /> {kri.trend}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* UNCTAD: Top Trading Nations */}
      <div className="card glass-card" style={{ marginTop: 24 }}>
        <div className="flex items-center gap-2 mb-6">
          <Globe size={18} color={SOURCE_COLORS.UNCTAD} />
          <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Top Trading Nations (UNCTAD)</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr><th>#</th><th>Country</th><th>Exports ($B)</th><th>Global Share</th></tr>
            </thead>
            <tbody>
              {(unctad?.data?.top_trading_nations || []).map(n => (
                <tr key={n.rank}>
                  <td style={{ fontWeight: 700, color: "var(--text-secondary)" }}>{n.rank}</td>
                  <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{n.country}</td>
                  <td style={{ fontFamily: "monospace" }}>${n.exports_usd_bn.toLocaleString()}B</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div style={{ flex: 1, height: 6, background: "var(--border-color)", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${(n.share_pct / 15) * 100}%`, height: "100%", background: SOURCE_COLORS.UNCTAD, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: "0.8rem", fontWeight: 600, color: SOURCE_COLORS.UNCTAD }}>{n.share_pct}%</span>
                    </div>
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

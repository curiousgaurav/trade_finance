import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  SquareAsterisk, 
  LayoutDashboard, 
  Building2, 
  Users, 
  FileText,
  Blocks,
  ChevronDown,
  ArrowRightLeft,
  ShieldAlert,
  LogOut,
  BarChart3,
  Globe
} from "lucide-react";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const userName = localStorage.getItem("user") || "User";

  const handleLogout = (e) => {
    e.stopPropagation();
    localStorage.clear();
    navigate("/");
  };

  const userId = localStorage.getItem("userId");
  const role = (localStorage.getItem("role") || "").toLowerCase();


  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/organization", label: "Organizations", icon: Building2 },
    ...(role === "admin" || role === "auditor" || role === "bank" ? [
      { path: "/users", label: "Users", icon: Users },
    ] : []),
    { path: "/documents", label: "Documents", icon: FileText },
    { path: "/transactions", label: "Transactions", icon: ArrowRightLeft },
    ...(role === "admin" || role === "auditor" || role === "bank" ? [
      { path: "/explorer", label: "Ledger Explorer", icon: Blocks },
    ] : []),
    ...(role === "admin" || role === "auditor" || role === "bank" ? [{ path: "/analytics", label: "Analytics & Risk", icon: BarChart3 }] : []),
    { path: "/trade-data", label: "Trade Data", icon: Globe },
    ...(role === "auditor" || role === "admin" ? [{ path: "/integrity", label: "Integrity Checks", icon: ShieldAlert }] : []),
  ];

  return (
    <div className="sidebar animate-fade-in" style={{ borderRight: '1px solid var(--border-color)' }}>
      <div className="sidebar-header" style={{ padding: '0 28px' }}>
        <div style={{ 
          width: 32, 
          height: 32, 
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', 
          borderRadius: 10, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 4px 10px rgba(79, 70, 229, 0.4)'
        }}>
          <SquareAsterisk size={18} color="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#fff' }}>Trade <span style={{ color: 'var(--color-primary)' }}>Flow</span></span>
      </div>

      <nav className="sidebar-nav" style={{ padding: '24px 20px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${isActive ? "active" : ""}`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div 
        className="sidebar-footer" 
        onClick={() => userId && navigate(`/users/${userId}`)} 
        style={{ 
          margin: '16px 20px 24px', 
          padding: '12px',
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
        }}
      >
        <div className="sidebar-avatar" style={{ 
          background: 'linear-gradient(135deg, #334155, #1e293b)', 
          color: 'white', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          border: '2px solid rgba(255,255,255,0.1)',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{userName.charAt(0)}</span>
        </div>
        <div className="flex justify-between items-center" style={{ flex: 1, overflow: 'hidden', marginLeft: '12px' }}>
          <div className="flex flex-col overflow-hidden">
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{userName}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-sidebar)', textTransform: 'capitalize' }}>{role}</span>
          </div>
          <button 
            onClick={handleLogout}
            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer', color: '#94a3b8', transition: 'all 0.2s' }}
            title="Logout"
            onMouseOver={(e) => e.currentTarget.style.color = '#ef4444'}
            onMouseOut={(e) => e.currentTarget.style.color = '#94a3b8'}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
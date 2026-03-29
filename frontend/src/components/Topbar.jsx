import React, { useState, useEffect, useRef } from 'react';
import { Settings, LogOut, Mail, Building2, Shield, Sun, Moon, Lock, X, Key } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: localStorage.getItem('user') || "User",
    email: localStorage.getItem('email') || "",
    role: localStorage.getItem('role') || "",
    organization: localStorage.getItem('organization') || "",
    id: localStorage.getItem('userId') || ""
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ old_password: '', new_password: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const dropdownRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await API.get("/users/me");
        setUser(res.data);
        if (res.data.id) localStorage.setItem('userId', res.data.id);
      } catch (err) {
        // use localstorage fallback
      }
    };
    fetchUser();
    
    // Close dropdown on click outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname.split('/')[1];
    if (!path || path === 'dashboard') return 'Dashboard';
    if (path === 'organization') return 'Organizations';
    if (path === 'users') return 'Users';
    if (path === 'documents') return 'Documents';
    if (path === 'upload') return 'Upload Document';
    if (path === 'explorer') return 'Ledger Explorer';
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.new_password !== pwdForm.confirm) {
      setPwdMsg('error:Passwords do not match');
      return;
    }
    if (pwdForm.new_password.length < 6) {
      setPwdMsg('error:Password must be at least 6 characters');
      return;
    }
    setPwdLoading(true);
    setPwdMsg('');
    try {
      await API.put('/users/change-password', {
        old_password: pwdForm.old_password,
        new_password: pwdForm.new_password
      });
      setPwdMsg('success:Password changed successfully!');
      setPwdForm({ old_password: '', new_password: '', confirm: '' });
    } catch (err) {
      setPwdMsg('error:' + (err.response?.data?.detail || 'Failed to change password'));
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <>
    <div className="topbar animate-fade-in" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
      <div className="topbar-left">
        <h2 className="topbar-title" style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>{getPageTitle()}</h2>
      </div>
      <div className="topbar-actions">
        <button className="topbar-icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="topbar-icon-btn" onClick={() => { setShowChangePwd(true); setPwdMsg(''); }} title="Change Password">
          <Settings size={20} />
        </button>
        
          <div className="flex items-center gap-1 ml-4 relative" ref={dropdownRef}>
            <div 
              className="flex items-center gap-3 cursor-pointer" 
              onClick={() => user.id && navigate(`/users/${user.id}`)}
              style={{ padding: '4px 8px', borderRadius: '8px', transition: 'background-color 0.2s' }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              title="View Profile"
            >
              <div className="sidebar-avatar flex items-center justify-center bg-gray-200 text-gray-600" style={{background: '#f1f5f9', color: '#475569', display: 'flex', width: 32, height: 32, borderRadius: '50%'}}>
                <span style={{ fontSize: '15px', fontWeight: 'bold' }}>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
              </div>
              <span style={{fontSize: '0.95rem', fontWeight: 500, color: '#111827', userSelect: 'none'}}>
                {user.name}
              </span>
            </div>
            
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              style={{ 
                background: 'none', 
                border: 'none', 
                padding: '8px 4px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center',
                color: '#64748b'
              }}
            >
              <span style={{fontSize: '0.65rem', verticalAlign: 'middle', transform: showDropdown ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}>▼</span>
            </button>

          {showDropdown && (
            <div className="glass-card" style={{
              position: 'absolute',
              top: 'calc(100% + 12px)',
              right: 0,
              width: '300px',
              borderRadius: '16px',
              overflow: 'hidden',
              zIndex: 100,
              animation: 'fadeIn 0.2s ease-out forwards',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{user.name}</div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    <Mail size={13} /> <span className="truncate w-32">{user.email || 'No email available'}</span>
                  </div>
                  <button 
                    onClick={() => { navigate(`/users/${user.id}`); setShowDropdown(false); }}
                    style={{ fontSize: '0.75rem', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                  >
                    Profile
                  </button>
                </div>
              </div>
              
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="flex items-center gap-3">
                  <div style={{ width: 36, height: 36, borderRadius: '8px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                    <Shield size={18} color="#3b82f6" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</span>
                    <span style={{ fontSize: '0.9rem', color: '#1e293b', fontWeight: 500, textTransform: 'capitalize' }}>{user.role}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div style={{ width: 36, height: 36, borderRadius: '8px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={18} color="#8b5cf6" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Organization</span>
                    <span style={{ fontSize: '0.9rem', color: '#1e293b', fontWeight: 500 }}>{user.organization?.name || user.organization || 'Not assigned'}</span>
                  </div>
                </div>
              </div>
              
              <div style={{ padding: '12px', background: 'rgba(255,255,255,0.01)' }}>
                <button 
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    padding: '12px',
                    color: '#ef4444',
                    background: 'rgba(239, 68, 68, 0.05)',
                    border: '1px solid rgba(239, 68, 68, 0.1)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#ef4444';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
                    e.currentTarget.style.color = '#ef4444';
                  }}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* Change Password Modal */}
      {showChangePwd && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={() => setShowChangePwd(false)}>
          <div className="card" style={{
            width: '400px', padding: '32px',
            borderRadius: '16px', position: 'relative',
            boxShadow: '0 25px 50px rgba(0,0,0,0.3)'
          }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowChangePwd(false)} style={{
              position: 'absolute', top: 16, right: 16,
              background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af'
            }}><X size={20} /></button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ padding: 10, background: '#eff6ff', borderRadius: 10 }}>
                <Key size={20} color="#1769e0" />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>Change Password</h3>
                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: 2 }}>Update your account password</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>Current Password</label>
                <input
                  className="input" type="password" placeholder="••••••••"
                  value={pwdForm.old_password}
                  onChange={e => setPwdForm({ ...pwdForm, old_password: e.target.value })}
                  required style={{ padding: '10px 12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>New Password</label>
                <input
                  className="input" type="password" placeholder="Min. 6 characters"
                  value={pwdForm.new_password}
                  onChange={e => setPwdForm({ ...pwdForm, new_password: e.target.value })}
                  required style={{ padding: '10px 12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>Confirm New Password</label>
                <input
                  className="input" type="password" placeholder="Repeat new password"
                  value={pwdForm.confirm}
                  onChange={e => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                  required style={{ padding: '10px 12px' }}
                />
              </div>

              {pwdMsg && (
                <div style={{
                  padding: '10px 14px', borderRadius: 8, fontSize: '0.875rem', textAlign: 'center',
                  background: pwdMsg.startsWith('success') ? '#dcfce7' : '#fee2e2',
                  color: pwdMsg.startsWith('success') ? '#16a34a' : '#dc2626'
                }}>
                  {pwdMsg.startsWith('success') ? '✓ ' : '✕ '}{pwdMsg.replace(/^(success|error):/, '')}
                </div>
              )}

              <button type="submit" className="btn-primary" disabled={pwdLoading} style={{ justifyContent: 'center', marginTop: 4 }}>
                {pwdLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.access_token);
      if (res.data.id) localStorage.setItem("userId", res.data.id);
      try {
        const userRes = await API.get("/users/me");
        localStorage.setItem("user", userRes.data.name);
        localStorage.setItem("role", userRes.data.role);
        localStorage.setItem("organization", userRes.data.organization);
        if (userRes.data.id) localStorage.setItem("userId", userRes.data.id);
      } catch (err) {}
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div className="card" style={{ width: '420px', padding: '48px 40px' }}>
        <h2 className="center-text" style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '32px', color: '#111827' }}>
          Trade Finance Explorer
        </h2>
        
        <input
          className="input"
          style={{ marginBottom: '16px', padding: '12px' }}
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />
        <input
          className="input"
          style={{ marginBottom: '24px', padding: '12px' }}
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />
        
        <button 
          onClick={handleLogin}
          style={{ 
            width: '100%', 
            background: '#1769e0', 
            color: 'white', 
            border: 'none', 
            padding: '14px', 
            borderRadius: '6px', 
            fontSize: '1rem', 
            fontWeight: 500,
            marginBottom: '20px',
            cursor: 'pointer'
          }}>
          Login
        </button>
        
        <div className="center-text" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <a href="#" className="link" onClick={(e) => e.preventDefault()} style={{ color: '#1769e0', fontSize: '0.9rem', textDecoration: 'none' }}>
            Forgot password?
          </a>
          <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
            Don't have an account? <a href="/register" className="link" style={{ color: '#1769e0', fontWeight: 500, textDecoration: 'none' }}>Register</a>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
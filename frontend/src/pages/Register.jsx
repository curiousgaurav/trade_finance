
import React, { useState } from "react"
import API from "../services/api"

export default function Register(){

 const [name,setName] = useState("")
 const [email,setEmail] = useState("")
 const [password,setPassword] = useState("")
 const [role,setRole] = useState("bank")
 const [orgName,setOrgName] = useState("")
 const [error, setError] = useState("")
 const [loading, setLoading] = useState(false)

 const register = async () => {
   try {
     setError("")
     setLoading(true)

     // Validate fields
     if (!name || !email || !password || !orgName) {
       setError("Please fill in all required fields")
       return
     }

     const response = await API.post("/auth/register",{
        name,
        email,
        password,
        role,
        org_name: orgName
     })

     alert("Account created! You can now login.")
     
     // Redirect to login
     window.location.href = "/"

   } catch (err) {
     const errorMsg = err.response?.data?.detail || err.message || "Registration failed"
     setError(errorMsg)
     console.error("Registration error:", err)
   } finally {
     setLoading(false)
   }
 }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div className="card" style={{ width: '420px', padding: '48px 40px' }}>
        <h2 className="center-text" style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '8px', color: '#111827' }}>
          Trade Finance Explorer
        </h2>
        <div className="center-text" style={{ marginBottom: '32px', color: '#6b7280', fontSize: '0.9rem' }}>
          Create your account
        </div>

        {error && (
          <div style={{ color: '#b91c1c', marginBottom: '16px', padding: '12px', backgroundColor: '#fef2f2', borderRadius: '6px', fontSize: '0.85rem', border: '1px solid #fee2e2' }}>
            {error}
          </div>
        )}

        <input 
          className="input" 
          style={{ marginBottom: '16px', padding: '12px' }} 
          placeholder="Full Name" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
        />
        <input 
          className="input" 
          style={{ marginBottom: '16px', padding: '12px' }} 
          placeholder="Email Address" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          type="email" 
        />
        <input 
          className="input" 
          style={{ marginBottom: '16px', padding: '12px' }} 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          type="password" 
        />

        <select 
          className="input" 
          style={{ marginBottom: '16px', padding: '12px' }} 
          value={role} 
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="bank">Bank</option>
          <option value="admin">Admin</option>
          <option value="corporate">Corporate</option>
          <option value="auditor">Auditor</option>
        </select>

        <input 
          className="input" 
          style={{ marginBottom: '24px', padding: '12px' }} 
          placeholder="Organization Name" 
          value={orgName} 
          onChange={(e) => setOrgName(e.target.value)} 
        />

        <button 
          onClick={register} 
          disabled={loading}
          style={{ 
            width: '100%', 
            background: loading ? '#93c5fd' : '#1769e0', 
            color: 'white', 
            border: 'none', 
            padding: '14px', 
            borderRadius: '6px', 
            fontSize: '1rem', 
            fontWeight: 500,
            marginBottom: '20px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <div className="center-text" style={{ fontSize: '0.9rem', color: '#6b7280' }}>
          Already have an account? <a href="/login" className="link" style={{ color: '#1769e0', fontWeight: 500, textDecoration: 'none' }}>Login</a>
        </div>
      </div>
    </div>
  );
}
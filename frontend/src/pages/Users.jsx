import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [riskScores, setRiskScores] = useState({});
  const [organizations, setOrganizations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "User",
    organization_id: ""
  });

  const role = (localStorage.getItem("role") || "").toLowerCase();

  useEffect(() => {
    if (role === "admin" || role === "bank") {
      fetchUsers();
      fetchOrganizations();
      fetchRiskScores();
    }
  }, [role]);

  const fetchRiskScores = async () => {
    try {
      const response = await api.get("/api/analytics/risk-scores");
      const scoresMap = {};
      response.data.forEach(item => {
        scoresMap[item.user_id] = item.score;
      });
      setRiskScores(scoresMap);
    } catch (error) {
      console.error("Error fetching risk scores:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/organization/");
      setOrganizations(response.data);
    } catch (error) {
      console.error("Error fetching organizations:", error);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users/", formData);
      setShowForm(false);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "User",
        organization_id: ""
      });
      fetchUsers();
      fetchRiskScores();
    } catch (error) {
      console.error("Error adding user:", error);
    }
  };

  const renderStars = (score) => {
    const stars = Math.round((score || 50) / 20); // 0-100 -> 0-5 stars
    return (
      <div className="flex gap-0.5" style={{ color: '#fbbf24' }}>
        {[...Array(5)].map((_, i) => (
          <span key={i} style={{ fontSize: '1.1rem', opacity: i < stars ? 1 : 0.2 }}>★</span>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 style={{fontSize: '1.25rem', fontWeight: 600, color: '#111827'}}>Users</h2>
        {role === "admin" && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Add User"}
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex gap-4 mb-6">
          <select className="input" style={{width: '200px', background: '#f9fafb', padding: '10px 14px'}}>
            <option>Filter by Role</option>
          </select>
          <select className="input" style={{width: '200px', background: '#f9fafb', padding: '10px 14px'}}>
            <option>Filter by Organization</option>
          </select>
        </div>

        {showForm && role === "admin" && (
          <form onSubmit={handleAddUser} style={{marginBottom: 24, padding: 24, background: "#f9fafb", borderRadius: 8, border: '1px solid #e5e7eb'}}>
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16}}>
              <input className="input" type="text" placeholder="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              <input className="input" type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              <input className="input" type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
              <select className="input" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                <option value="User">User</option>
                <option value="admin">Admin</option>
                <option value="bank">Bank</option>
                <option value="auditor">Auditor</option>
              </select>
              <select className="input" value={formData.organization_id} onChange={(e) => setFormData({...formData, organization_id: e.target.value})} required>
                <option value="">Select Organization</option>
                {organizations.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary mt-4">Save User</button>
          </form>
        )}

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Organization</th>
                <th>Trust Rating</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr 
                  key={user.id || index} 
                  onClick={() => navigate(`/users/${user.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div style={{width: 32, height: 32, borderRadius: 16, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#475569'}}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span style={{fontWeight: 500, color: '#111827'}}>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.organization || "Unknown"}</td>
                  <td>{user.role?.toLowerCase() === 'user' ? renderStars(riskScores[user.id]) : <span style={{color: '#9ca3af', fontSize: '0.85rem'}}>N/A</span>}</td>
                  <td><span className="badge badge-verified">Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
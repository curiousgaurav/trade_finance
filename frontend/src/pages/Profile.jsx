import React, { useState, useEffect } from "react";
import api from "../services/api";

const Profile = () => {
  const [user, setUser] = useState({});
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get("/users/me");
      setUser(response.data);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.confirm_password) {
      setMessage("New passwords do not match");
      return;
    }
    try {
      await api.put("/users/change-password", {
        old_password: passwordData.old_password,
        new_password: passwordData.new_password
      });
      setMessage("Password changed successfully");
      setPasswordData({ old_password: "", new_password: "", confirm_password: "" });
      setShowChangePassword(false);
    } catch (error) {
      setMessage(error.response?.data?.detail || "Error changing password");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#111827" }}>My Profile</h2>
      </div>

      <div className="card" style={{ maxWidth: "500px" }}>
        <div style={{ width: "100%" }}>
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div style={{ width: 56, height: 56, borderRadius: 28, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700, color: '#1769e0' }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111827' }}>{user.name}</h3>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Manage your account settings</p>
            </div>
          </div>

          <div className="grid gap-4">
            <p style={{ margin: "4px 0", color: "#374151", fontSize: "0.95rem" }}><strong>Email:</strong> {user.email}</p>
            <p style={{ margin: "4px 0", color: "#374151", fontSize: "0.95rem" }}><strong>Role:</strong> <span style={{ textTransform: 'capitalize' }}>{user.role}</span></p>
            <p style={{ margin: "4px 0", color: "#374151", fontSize: "0.95rem" }}><strong>Organization:</strong> {user.organization || "No Organization"}</p>
          </div>
        </div>

        <button 
          className="btn-outline" 
          style={{ marginTop: 24, width: '100%', justifyContent: 'center' }} 
          onClick={() => setShowChangePassword(!showChangePassword)}
        >
          {showChangePassword ? "Cancel" : "Change Password"}
        </button>

        {showChangePassword && (
          <form onSubmit={handleChangePassword} style={{ marginTop: 24, padding: 16, background: '#f8fafc', borderRadius: 8 }}>
            <div className="grid gap-3">
              <input
                className="input"
                type="password"
                placeholder="Old Password"
                value={passwordData.old_password}
                onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="New Password"
                value={passwordData.new_password}
                onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="Confirm New Password"
                value={passwordData.confirm_password}
                onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                required
              />
              <button type="submit" className="btn-primary" style={{ height: 42 }}>Update Password</button>
            </div>
          </form>
        )}
        {message && <p style={{ marginTop: 16, fontSize: '0.9rem', textAlign: 'center', color: message.includes("successfully") ? "#16a34a" : "#ef4444" }}>{message}</p>}
      </div>
    </div>
  );
};

export default Profile;
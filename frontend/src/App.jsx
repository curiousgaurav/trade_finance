import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Users from "./pages/Users";
import UserDetail from "./pages/UserDetail";
import Organization from "./pages/Organization";
import UploadDocument from "./pages/UploadDocument";
import Documents from "./pages/Documents";
import DocumentDetail from "./pages/DocumentDetail";
import LedgerExplorer from "./pages/LedgerExplorer";
import Transactions from "./pages/Transactions";
import TransactionDetail from "./pages/TransactionDetail";
import IntegrityAlerts from "./pages/IntegrityAlerts";
import Analytics from "./pages/Analytics";
import TradeData from "./pages/TradeData";
import Layout from "./components/Layout";

const AnalyticsRoute = () => {
  const role = localStorage.getItem("role")?.toLowerCase() || "";
  if (["admin", "auditor", "bank"].includes(role)) {
    return <Analytics />;
  }
  return <Navigate to="/dashboard" />;
};

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/:id" element={<UserDetail />} />
          <Route path="/organization" element={<Organization />} />
          <Route path="/upload" element={<UploadDocument />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/documents/:id" element={<DocumentDetail />} />
          <Route path="/explorer" element={<LedgerExplorer />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/transactions/:id" element={<TransactionDetail />} />
          <Route path="/integrity" element={<IntegrityAlerts />} />
          <Route 
            path="/analytics" 
            element={<AnalyticsRoute />} 
          />
          <Route path="/trade-data" element={<TradeData />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
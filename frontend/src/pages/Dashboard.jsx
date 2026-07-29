import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  async function loadSummary() {
    try {
      const { data } = await api.get("/items/summary");
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  async function handleResolve(item, status) {
    await api.post(`/items/${item._id}/resolve`, { status });
    loadSummary();
  }

  if (error) return <div className="page alert alert-error">{error}</div>;
  if (!summary) return <div className="page muted">Loading dashboard...</div>;

  const wastedQty = summary.usageStats.wasted.quantity;
  const consumedQty = summary.usageStats.consumed.quantity;
  const total = wastedQty + consumedQty;
  const wastePct = total > 0 ? Math.round((wastedQty / total) * 100) : 0;

  return (
    <div className="page">
      <h1>Welcome, {user?.name}</h1>
      <p className="muted">Here's what's happening in your kitchen.</p>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{summary.totalItems}</span>
          <span className="stat-label">Items in inventory</span>
        </div>
        <div className="stat-card stat-warning">
          <span className="stat-value">{summary.expiringSoonCount}</span>
          <span className="stat-label">Expiring within 3 days</span>
        </div>
        <div className="stat-card stat-danger">
          <span className="stat-value">{summary.expiredCount}</span>
          <span className="stat-label">Already expired</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{wastePct}%</span>
          <span className="stat-label">Of logged food was wasted</span>
        </div>
      </div>

      <section className="section">
        <h2>Use these soon</h2>
        {summary.recommendations.length === 0 ? (
          <p className="muted">Nothing expiring in the next 3 days. Nice work!</p>
        ) : (
          <div className="item-list">
            {summary.recommendations.map((item) => (
              <div className="item-card" key={item._id}>
                <div className="item-info">
                  <div className="item-title">
                    <strong>{item.name}</strong>
                    <span className="badge badge-soon">
                      {new Date(item.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="item-meta">
                    {item.quantity} {item.unit} &middot; {item.category}
                  </div>
                </div>
                <div className="item-actions">
                  <button className="btn-small btn-success" onClick={() => handleResolve(item, "consumed")}>
                    Consumed
                  </button>
                  <button className="btn-small btn-warning" onClick={() => handleResolve(item, "wasted")}>
                    Wasted
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {summary.expiredItems.length > 0 && (
        <section className="section">
          <h2>Expired — clear these out</h2>
          <div className="item-list">
            {summary.expiredItems.map((item) => (
              <div className="item-card" key={item._id}>
                <div className="item-info">
                  <div className="item-title">
                    <strong>{item.name}</strong>
                    <span className="badge badge-expired">
                      Expired {new Date(item.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="item-meta">
                    {item.quantity} {item.unit} &middot; {item.category}
                  </div>
                </div>
                <div className="item-actions">
                  <button className="btn-small btn-warning" onClick={() => handleResolve(item, "wasted")}>
                    Mark wasted
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="muted">
        Manage everything in the <Link to="/inventory">Inventory</Link> page.
      </p>
    </div>
  );
}

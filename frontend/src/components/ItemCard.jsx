import React from "react";

function getExpiryStatus(expiryDate) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffDays = Math.round((expiry - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: "Expired", className: "badge-expired" };
  if (diffDays <= 3) return { label: `Expires in ${diffDays}d`, className: "badge-soon" };
  return { label: `Expires in ${diffDays}d`, className: "badge-ok" };
}

export default function ItemCard({ item, onEdit, onDelete, onResolve }) {
  const status = getExpiryStatus(item.expiryDate);

  return (
    <div className="item-card">
      <div className="item-info">
        <div className="item-title">
          <strong>{item.name}</strong>
          <span className={`badge ${status.className}`}>{status.label}</span>
        </div>
        <div className="item-meta">
          {item.quantity} {item.unit} &middot; {item.category} &middot; exp.{" "}
          {new Date(item.expiryDate).toLocaleDateString()}
        </div>
      </div>
      <div className="item-actions">
        <button className="btn-small btn-success" onClick={() => onResolve(item, "consumed")}>
          Consumed
        </button>
        <button className="btn-small btn-warning" onClick={() => onResolve(item, "wasted")}>
          Wasted
        </button>
        <button className="btn-small" onClick={() => onEdit(item)}>
          Edit
        </button>
        <button className="btn-small btn-danger" onClick={() => onDelete(item)}>
          Delete
        </button>
      </div>
    </div>
  );
}

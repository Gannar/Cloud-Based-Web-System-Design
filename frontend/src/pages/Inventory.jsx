import React, { useEffect, useState } from "react";
import api from "../api/axios";
import ItemForm from "../components/ItemForm.jsx";
import ItemCard from "../components/ItemCard.jsx";

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  async function loadItems() {
    setLoading(true);
    try {
      const { data } = await api.get("/items");
      setItems(data.items);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleCreateOrUpdate(form) {
    try {
      if (editingItem) {
        await api.put(`/items/${editingItem._id}`, form);
      } else {
        await api.post("/items", form);
      }
      setShowForm(false);
      setEditingItem(null);
      loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save item");
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.name}"?`)) return;
    await api.delete(`/items/${item._id}`);
    loadItems();
  }

  async function handleResolve(item, status) {
    await api.post(`/items/${item._id}/resolve`, { status });
    loadItems();
  }

  function startEdit(item) {
    setEditingItem(item);
    setShowForm(true);
  }

  function startAdd() {
    setEditingItem(null);
    setShowForm(true);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Inventory</h1>
        {!showForm && (
          <button className="btn-primary" onClick={startAdd}>
            + Add item
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card">
          <ItemForm
            initialItem={editingItem}
            onSubmit={handleCreateOrUpdate}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        </div>
      )}

      {loading ? (
        <p className="muted">Loading inventory...</p>
      ) : items.length === 0 ? (
        <p className="muted">No items yet. Add your first item to start tracking.</p>
      ) : (
        <div className="item-list">
          {items.map((item) => (
            <ItemCard
              key={item._id}
              item={item}
              onEdit={startEdit}
              onDelete={handleDelete}
              onResolve={handleResolve}
            />
          ))}
        </div>
      )}
    </div>
  );
}

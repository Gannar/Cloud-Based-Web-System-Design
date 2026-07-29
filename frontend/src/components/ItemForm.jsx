import React, { useEffect, useState } from "react";

const CATEGORIES = ["Dairy", "Produce", "Meat", "Bakery", "Frozen", "Pantry", "Beverages", "Other"];

const emptyForm = { name: "", category: "Other", quantity: 1, unit: "pcs", expiryDate: "" };

export default function ItemForm({ initialItem, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (initialItem) {
      setForm({
        name: initialItem.name,
        category: initialItem.category,
        quantity: initialItem.quantity,
        unit: initialItem.unit,
        expiryDate: initialItem.expiryDate.slice(0, 10),
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialItem]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          Item name
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g. Milk"
            required
          />
        </label>
        <label>
          Category
          <select value={form.category} onChange={(e) => handleChange("category", e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          Quantity
          <input
            type="number"
            min="0"
            step="0.1"
            value={form.quantity}
            onChange={(e) => handleChange("quantity", Number(e.target.value))}
            required
          />
        </label>
        <label>
          Unit
          <input
            type="text"
            value={form.unit}
            onChange={(e) => handleChange("unit", e.target.value)}
            placeholder="pcs, kg, L..."
          />
        </label>
        <label>
          Expiry date
          <input
            type="date"
            value={form.expiryDate}
            onChange={(e) => handleChange("expiryDate", e.target.value)}
            required
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn-primary">
          {initialItem ? "Save changes" : "Add item"}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

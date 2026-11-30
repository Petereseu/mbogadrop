import { useState } from "react";
import "../styles/VendorDashboard.css";

export default function AddProductModal({
  open,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    unit: "kg",
    image: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const data = new FormData();

    Object.keys(formData).forEach((key) => {
      data.append(key, formData[key]);
    });

    onSubmit(data);

    setFormData({
      name: "",
      description: "",
      price: "",
      stock_quantity: "",
      unit: "kg",
      image: null,
    });

    onClose();
  };

  if (!open) return null;

  return (
    <div className="modal-overlay">

      <div className="modal-card">

        <div className="modal-header">

          <h2>Add Product</h2>

          <button
            className="close-modal"
            onClick={onClose}
          >
            ✕
          </button>

        </div>

        <form
          className="modal-form"
          onSubmit={submit}
        >

          <input
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />

          <div className="modal-grid">

            <input
              type="number"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="stock_quantity"
              placeholder="Stock"
              value={formData.stock_quantity}
              onChange={handleChange}
              required
            />

          </div>

          <select
            name="unit"
            value={formData.unit}
            onChange={handleChange}
          >
            <option value="kg">Kilograms</option>
            <option value="bundle">Bundle</option>
            <option value="piece">Piece</option>
            <option value="bag">Bag</option>
          </select>

          <input
            type="file"
            name="image"
            accept="image/*"
            onChange={handleChange}
          />

          <button
            type="submit"
            className="save-product-btn"
          >
            Save Product
          </button>

        </form>

      </div>

    </div>
  );
}
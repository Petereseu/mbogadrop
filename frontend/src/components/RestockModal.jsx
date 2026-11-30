import { useEffect, useState } from "react";
import "../styles/VendorDashboard.css";

export default function RestockModal({
  open,
  product,
  onClose,
  onSubmit,
}) {
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    if (open) {
      setQuantity("");
    }
  }, [open]);

  if (!open || !product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!quantity || Number(quantity) <= 0) return;

    onSubmit(product.id, Number(quantity));

    onClose();
  };

  return (
    <div className="modal-overlay">

      <div className="modal-card small-modal">

        <div className="modal-header">

          <h2>Restock Product</h2>

          <button
            className="close-modal"
            onClick={onClose}
          >
            ✕
          </button>

        </div>

        <div className="restock-info">

          <h3>{product.name}</h3>

          <p>
            Current Stock:
            <strong>
              {" "}
              {product.stock_quantity} {product.unit}
            </strong>
          </p>

        </div>

        <form
          className="modal-form"
          onSubmit={handleSubmit}
        >

          <input
            type="number"
            min="1"
            placeholder="Quantity to add"
            value={quantity}
            onChange={(e) =>
              setQuantity(e.target.value)
            }
            required
          />

          <button
            className="save-product-btn"
            type="submit"
          >
            Update Stock
          </button>

        </form>

      </div>

    </div>
  );
}
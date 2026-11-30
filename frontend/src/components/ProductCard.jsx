import {
  FaEdit,
  FaTrash,
  FaBoxes,
  FaLeaf,
} from "react-icons/fa";

import "../styles/VendorDashboard.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "") || window.location.origin;

export default function ProductCard({
  product,
  onEdit,
  onDelete,
  onRestock,
}) {

  const image = product.image_url
    ? `${API_URL}${product.image_url}`
    : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";

  return (

    <div className="product-card">

      <div className="product-image-wrapper">

        <img
          src={image}
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";
          }}
        />

        <span
          className={
            product.stock_quantity > 5
              ? "stock-badge in-stock"
              : "stock-badge low-stock"
          }
        >
          <FaLeaf />

          {product.stock_quantity > 5
            ? "In Stock"
            : "Low Stock"}
        </span>

      </div>

      <div className="product-body">

        <h3 className="product-name">
          {product.name}
        </h3>

        <p className="product-description">
          {product.description ||
            "Fresh vegetables available."}
        </p>

        <div className="product-details">

          <div>

            <span className="label">
              Price
            </span>

            <strong>
              KSh {product.price}
            </strong>

          </div>

          <div>

            <span className="label">
              Unit
            </span>

            <strong>
              {product.unit}
            </strong>

          </div>

        </div>

        <div className="stock-row">

          <FaBoxes />

          <span>

            {product.stock_quantity}{" "}
            {product.unit}

          </span>

        </div>

        <div className="product-actions">

          <button
            className="edit-btn"
            onClick={() => onEdit(product)}
          >
            <FaEdit />

            Edit
          </button>

          <button
            className="restock-btn"
            onClick={() =>
              onRestock(product)
            }
          >
            <FaBoxes />

            Restock
          </button>

          <button
            className="delete-btn"
            onClick={() =>
              onDelete(product.id)
            }
          >
            <FaTrash />

            Delete
          </button>

        </div>

      </div>

    </div>

  );

}
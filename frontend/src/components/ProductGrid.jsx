import ProductCard from "./ProductCard";
import "../styles/VendorDashboard.css";

export default function ProductGrid({
  products,
  onEdit,
  onDelete,
  onRestock,
}) {
  if (!products || products.length === 0) {
    return (
      <div className="empty-products-card">
        <h2>No Products Yet</h2>

        <p>
          Start by adding your first product.
        </p>
      </div>
    );
  }

  return (
    <div className="products-grid">

      {products.map((product) => (

        <ProductCard
          key={product.id}
          product={product}
          onEdit={onEdit}
          onDelete={onDelete}
          onRestock={onRestock}
        />

      ))}

    </div>
  );
}
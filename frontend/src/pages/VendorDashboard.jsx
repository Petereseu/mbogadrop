import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import {
  createProduct,
  updateProduct,
  deleteProduct,
  restockProduct,
  getMyProducts,
} from "../services/productService";

import DashboardHeader from "../components/DashboardHeader";
import StatsCards from "../components/StatsCards";
import ProductGrid from "../components/ProductGrid";
import AddProductModal from "../components/AddProductModal";
import RestockModal from "../components/RestockModal";

import "../styles/VendorDashboard.css";

export default function VendorDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  /* ===============================
     PRODUCTS
  =============================== */

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  /* ===============================
     ADD / EDIT PRODUCT MODAL
  =============================== */

  const [showAddModal, setShowAddModal] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);

  /* ===============================
     RESTOCK MODAL
  =============================== */

  const [showRestockModal, setShowRestockModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  /* ===============================
     FORM DATA
  =============================== */

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    unit: "kg",
    image: null,
  });

  /* ===============================
     INITIAL LOAD
  =============================== */

  const loadProducts = async () => {
    try {
      setLoading(true);

      const data = await getMyProducts();

      setProducts(data);
    } catch (error) {
      console.error(error);

      toast.error("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void (async () => {
      await loadProducts();
    })();
  }, []);

  /* ===============================
     DASHBOARD STATISTICS
  =============================== */

  const totalProducts = products.length;

  const totalStock = useMemo(() => {
    return products.reduce(
      (sum, product) => sum + Number(product.stock_quantity),
      0
    );
  }, [products]);

  const lowStock = useMemo(() => {
    return products.filter((product) => Number(product.stock_quantity) <= 5)
      .length;
  }, [products]);

  const totalValue = useMemo(() => {
    return products.reduce(
      (sum, product) => sum + Number(product.price) * Number(product.stock_quantity),
      0
    );
  }, [products]);
  /* ===============================
     LOAD PRODUCTS
  =============================== */

  /* ===============================
     FORM INPUTS
  =============================== */

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  /* ===============================
     RESET FORM
  =============================== */

  const resetForm = () => {
    setEditingProduct(null);

    setFormData({
      name: "",
      description: "",
      price: "",
      stock_quantity: "",
      unit: "kg",
      image: null,
    });
  };

  /* ===============================
     CREATE / UPDATE PRODUCT
  =============================== */

  const handleCreateProduct = async (data) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);

        toast.success("Product updated successfully.");
      } else {
        await createProduct(data);

        toast.success("Product added successfully.");
      }

      resetForm();

      loadProducts();
    } catch (error) {
      console.error(error);

      toast.error(
        editingProduct ? "Failed to update product." : "Failed to create product."
      );
    }
  };

  /* ===============================
     EDIT PRODUCT
  =============================== */

  const handleEditProduct = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock_quantity: product.stock_quantity,
      unit: product.unit,
      image: null,
    });

    setShowAddModal(true);
  };

  /* ===============================
     DELETE PRODUCT
  =============================== */

  const handleDeleteProduct = async (id) => {
    const confirmDelete = window.confirm("Delete this product?");

    if (!confirmDelete) return;

    try {
      await deleteProduct(id);

      toast.success("Product deleted.");

      loadProducts();
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete product.");
    }
  };

  /* ===============================
     RESTOCK
  =============================== */

  const handleRestock = (product) => {
    setSelectedProduct(product);

    setShowRestockModal(true);
  };

  const handleRestockSubmit = async (productId, quantity) => {
    try {
      await restockProduct(productId, quantity);

      toast.success("Stock updated successfully.");

      loadProducts();
    } catch (error) {
      console.error(error);

      toast.error("Failed to update stock.");
    }
  };
  /* ===============================
     RENDER
  =============================== */

  return (
    <div className="vendor-dashboard">
      <DashboardHeader
        user={user}
        onAddProduct={() => {
          resetForm();
          setShowAddModal(true);
        }}
      />

      <StatsCards
        totalProducts={totalProducts}
        totalStock={totalStock}
        lowStock={lowStock}
        totalValue={totalValue}
      />

      <section className="dashboard-section">
        <div className="section-header">
          <div>
            <h2>My Products</h2>

            <p>
              Manage all products currently
              available in your shop.
            </p>
          </div>

          <button
            className="dashboard-add-btn"
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
          >
            + Add Product
          </button>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>

            <p>Loading products...</p>
          </div>
        ) : (
          <ProductGrid
            products={products}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
            onRestock={handleRestock}
          />
        )}
      </section>
      {/* =========================================
          ADD / EDIT PRODUCT MODAL
      ========================================= */}

      <AddProductModal
        open={showAddModal}
        editingProduct={editingProduct}
        formData={formData}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        onChange={handleInputChange}
        onSubmit={handleCreateProduct}
      />

      {/* =========================================
          RESTOCK MODAL
      ========================================= */}

      <RestockModal
        open={showRestockModal}
        product={selectedProduct}
        onClose={() => {
          setShowRestockModal(false);
          setSelectedProduct(null);
        }}
        onSubmit={handleRestockSubmit}
      />
    </div>
  );
}
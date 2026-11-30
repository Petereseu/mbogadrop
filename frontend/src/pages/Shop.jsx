import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  FaShoppingCart,
  FaSearch,
  FaLeaf,
} from "react-icons/fa";

import api from "../services/api";
import "../styles/shop.css";

const API_URL = api.defaults.baseURL.replace(/\/api\/?$/, "");

export default function Shop() {
  const { id } = useParams();

  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadShop = useCallback(async () => {
    try {
      const { data } = await api.get(`/products/shop/${id}`);

      console.log("SHOP RESPONSE:", data);
      console.log("VENDOR:", data.vendor);
      console.log("PRODUCTS:", data.products);

      setVendor(data.vendor);
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      setVendor(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void (async () => {
      await loadShop();
    })();
  }, [loadShop]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [products, search]);

  const addToCart = (product) => {
    let cart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const existing = cart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );

    window.dispatchEvent(new Event("cartUpdated"));

    alert(`${product.name} added to cart.`);
  };

  if (loading) {
    return (
      <div className="shop-loading">

        <div className="spinner"></div>

        <h2>Loading Shop...</h2>

      </div>
    );
  }

  return (
    <div className="shop-page">

      {/* SHOP HEADER */}

      <section className="shop-banner">

        <div className="shop-avatar">

          {vendor?.business_name
            ?.charAt(0)
            .toUpperCase()}

        </div>

        <div className="shop-details">

          <h1>{vendor?.business_name}</h1>

          <div className="shop-meta">

  <div className="shop-meta-item">
    <strong>Location</strong>
    <span>{vendor?.location}</span>
  </div>

  <div className="shop-meta-item">
    <strong>Phone</strong>
    <span>{vendor?.phone}</span>
  </div>

</div>

          <p>

            Fresh vegetables directly from your trusted
            Mama Mboga.

          </p>

          <div className="shop-stats">

            <span>

              🌱 {products.length} Products Available

            </span>

          </div>

        </div>

      </section>

      {/* SEARCH */}

      <section className="shop-search">

        <FaSearch />

        <input
          type="text"
          placeholder="Search vegetables..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

      </section>

      {/* PRODUCTS */}

      <section className="products-section">

        <div className="section-header">

          <h2>

            <FaLeaf />

            Available Products

          </h2>

          <span>

            {filteredProducts.length} Items

          </span>

        </div>

        {filteredProducts.length === 0 ? (

          <div className="empty-products">

            <h3>No Products Found</h3>

            <p>

              Try another search or check back later.

            </p>

          </div>

        ) : (

          <div className="shop-grid">

            {filteredProducts.map((product) => {

              const image = product.image_url
                ? `${API_URL}${product.image_url}`
                : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";

              return (

                <div
                  key={product.id}
                  className="shop-product-card"
                >

                  <img
                    src={image}
                    alt={product.name}
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";
                    }}
                  />

                  <div className="product-content">

                    <h3>{product.name}</h3>

                    <p>

                      {product.description ||
                        "Fresh farm produce."}

                    </p>

                    <div className="product-price">

                      <strong>

                        KSh {product.price}

                      </strong>

                      <span>

                        / {product.unit}

                      </span>

                    </div>

                    {product.stock_quantity > 0 ? (

                      <div className="product-stock in-stock">

                        {product.stock_quantity}{" "}
                        {product.unit} Available

                      </div>

                    ) : (

                      <div className="product-stock out-stock">

                        Out of Stock

                      </div>

                    )}

                    <button
                      className="cart-btn"
                      disabled={
                        product.stock_quantity <= 0
                      }
                      onClick={() =>
                        addToCart(product)
                      }
                    >

                      <FaShoppingCart />

                      Add to Cart

                    </button>

                  </div>

                </div>

              );
            })}

          </div>

        )}

      </section>

    </div>
  );
}
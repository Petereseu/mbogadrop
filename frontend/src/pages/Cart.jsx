import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../styles/cart.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "") || window.location.origin;

export default function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const saveCart = (updatedCart) => {
    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  const increaseQuantity = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: item.quantity + 1,
          }
        : item
    );

    saveCart(updatedCart);
  };

  const decreaseQuantity = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity:
              item.quantity > 1
                ? item.quantity - 1
                : 1,
          }
        : item
    );

    saveCart(updatedCart);
  };

  const removeItem = (id) => {
    const updatedCart = cart.filter(
      (item) => item.id !== id
    );

    saveCart(updatedCart);
  };

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
    0
  );
  return (
    <div className="page-container">

      <div className="cart-header">

        <div>

          <h1>🛒 My Shopping Cart</h1>

          <p>
            {totalItems} item{totalItems !== 1 ? "s" : ""} in your basket
          </p>

        </div>

        <Link
          to="/"
          className="continue-shopping"
        >
          ← Continue Shopping
        </Link>

      </div>

      {cart.length === 0 ? (

        <div className="empty-cart">

          <div className="empty-cart-icon">
            🥬
          </div>

          <h2>Your Basket is Empty</h2>

          <p>
            Fresh vegetables are waiting for you.
          </p>

          <Link
            to="/"
            className="btn btn-primary"
          >
            Browse Products
          </Link>

        </div>

      ) : (

        <div className="cart-layout">

          {/* CART ITEMS */}

          <div className="cart-items">

            {cart.map((item) => (

              <div
                key={item.id}
                className="cart-card"
              >

                <img
                  src={
                    item.image_url
                      ? `${API_URL}${item.image_url}`
                      : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600"
                  }
                  alt={item.name}
                  className="cart-image"
                />

                <div className="cart-info">

                  <h3>{item.name}</h3>

                  <p className="vendor-name">
                    🥬 {item.business_name}
                  </p>

                  <p className="item-price">
                    KSh {item.price} / {item.unit}
                  </p>

                  <div className="quantity-box">

                    <button
                      onClick={() =>
                        decreaseQuantity(item.id)
                      }
                    >
                      −
                    </button>

                    <span>
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        increaseQuantity(item.id)
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

                <div className="cart-actions">

                  <h3>
                    KSh{" "}
                    {item.price * item.quantity}
                  </h3>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      removeItem(item.id)
                    }
                  >
                    🗑 Remove
                  </button>

                </div>

              </div>

            ))}

          </div>

          {/* SUMMARY */}

          <aside className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">

              <span>Items</span>

              <span>{totalItems}</span>

            </div>

            <div className="summary-row">

              <span>Subtotal</span>

              <span>KSh {subtotal}</span>

            </div>

            <div className="summary-row">

              <span>Delivery</span>

              <span>Pickup</span>

            </div>

            <hr />

            <div className="summary-total">

              <span>Total</span>

              <span>KSh {subtotal}</span>

            </div>

            <button
              className="btn btn-primary checkout-btn"
              onClick={() =>
                navigate("/checkout")
              }
            >
              Proceed to Checkout →
            </button>

            <Link
              to="/"
              className="summary-link"
            >
              Continue Shopping
            </Link>

          </aside>

        </div>

      )}

    </div>
  );
}

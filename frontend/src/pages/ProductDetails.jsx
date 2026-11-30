import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import api from "../services/api";
import socket from "../services/socket";

import "../styles/product.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "") || window.location.origin;

const placeholderImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);

  const [cartMessage, setCartMessage] =
    useState("");

  const [quantity, setQuantity] =
    useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response =
          await api.get(`/products/${id}`);

        setProduct(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();

    socket.on(
      "stockUpdated",
      (updatedProduct) => {
        if (
          updatedProduct.id === Number(id)
        ) {
          fetchProduct();
        }
      }
    );

    return () => {
      socket.off("stockUpdated");
    };
  }, [id]);

  const increaseQuantity = () => {
    if (
      quantity <
      product.stock_quantity
    ) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    if (
      product.stock_quantity <= 0
    ) {
      setCartMessage(
        "Product is currently out of stock."
      );

      setTimeout(() => {
        setCartMessage("");
      }, 3000);

      return;
    }

    const cart =
      JSON.parse(
        localStorage.getItem("cart")
      ) || [];

    const existing =
      cart.find(
        (item) =>
          item.id === product.id
      );

    if (
      existing &&
      existing.quantity +
        quantity >
        product.stock_quantity
    ) {
      setCartMessage(
        `Only ${product.stock_quantity} ${product.unit} available.`
      );

      setTimeout(() => {
        setCartMessage("");
      }, 3000);

      return;
    }

    let updatedCart;

    if (existing) {
      updatedCart = cart.map(
        (item) =>
          item.id === product.id
            ? {
                ...item,
                quantity:
                  item.quantity +
                  quantity,
              }
            : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          image_url:
            product.image_url,
          business_name:
            product.business_name,
          quantity,
        },
      ];
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    setCartMessage(
      `${quantity} ${product.unit} of ${product.name} added to cart.`
    );

    setTimeout(() => {
      setCartMessage("");
    }, 3000);
  };
    if (loading) {
    return (
      <div className="page-container">
        <h2>Loading product...</h2>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-container">
        <Link to="/" className="back-link">
          ← Back to Products
        </Link>

        <h2>Product not found.</h2>
      </div>
    );
  }

  const imageSrc = product.image_url
    ? `${API_URL}${product.image_url}`
    : placeholderImage;

  const stockStatus =
    product.stock_quantity === 0
      ? "out"
      : product.stock_quantity <= 5
      ? "low"
      : "available";

  return (
    <div className="page-container">

      <Link
        to="/"
        className="back-link"
      >
        ← Back to Products
      </Link>

      <div className="product-page">

        {/* LEFT */}

        <div className="product-image-card">

          <img
            src={imageSrc}
            alt={product.name}
            className="product-main-image"
            onError={(e)=>{
              e.target.src=placeholderImage;
            }}
          />

        </div>

        {/* RIGHT */}

        <div className="product-details">

          <h1 className="product-title">
            {product.name}
          </h1>

          <p className="product-price">
            KSh {product.price}
            <span>
              {" "} / {product.unit}
            </span>
          </p>

          <div className="product-stock">

            {stockStatus==="available" && (
              <span className="badge badge-success">
                Plenty Available
              </span>
            )}

            {stockStatus==="low" && (
              <span className="badge badge-warning">
                Only {product.stock_quantity} {product.unit} Left
              </span>
            )}

            {stockStatus==="out" && (
              <span className="badge badge-danger">
                Out of Stock
              </span>
            )}

          </div>

          <div className="vendor-card">

            <h3>
              🥬 {product.business_name}
            </h3>

            <p>
              📍 {product.location}
            </p>

            <p>
              📞 {product.phone}
            </p>

          </div>

          <div className="description-card">

            <h3>Description</h3>

            <p>
              {product.description ||
                "Fresh produce sourced directly from trusted Mama Mbogas."}
            </p>

          </div>

          <div className="quantity-section">

            <label>
              Quantity
            </label>

            <div className="quantity-box">

              <button
                onClick={decreaseQuantity}
                disabled={quantity===1}
              >
                −
              </button>

              <span>
                {quantity}
              </span>

              <button
                onClick={increaseQuantity}
                disabled={
                  quantity>=product.stock_quantity
                }
              >
                +
              </button>

            </div>

          </div>

          {cartMessage && (

            <div className="cart-message">

              {cartMessage}

            </div>

          )}

          <div className="action-buttons">

            <button
              className="btn btn-primary"
              disabled={
                product.stock_quantity===0
              }
              onClick={handleAddToCart}
            >
              {product.stock_quantity>0
                ? "🛒 Add To Cart"
                : "Out Of Stock"}
            </button>

            <button
              className="btn btn-secondary"
            >
              📦 Request Order
            </button>

          </div>

          <div className="product-meta">

            <div>

              <strong>
                Available Stock
              </strong>

              <p>
                {product.stock_quantity} {product.unit}
              </p>

            </div>

            <div>

              <strong>
                Unit
              </strong>

              <p>
                {product.unit}
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
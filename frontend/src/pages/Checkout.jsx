import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder } from "../services/orderService";

import "../styles/checkout.css";

export default function Checkout() {

    const navigate = useNavigate();

    const [cart, setCart] = useState(() => {
        try { return JSON.parse(localStorage.getItem("cart")) || []; }
        catch { return []; }
    });

    const loggedUser = (() => { try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; } })();
    const [formData, setFormData] = useState({
        full_name: loggedUser?.full_name || "",
        phone: loggedUser?.phone || "",
        delivery_address: loggedUser?.location || "",
    });

    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState("");

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const total = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    const handleChange = (e) => {

        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (cart.length === 0) {

            setMessage("Your cart is empty.");

            return;

        }

        setLoading(true);

        setMessage("");

        try {

            const orderData = {

                delivery_address:
                    formData.delivery_address,

                items: cart.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                })),

            };

            await createOrder(orderData);

            localStorage.removeItem("cart");

            setMessage("✅ Order placed successfully!");

            setTimeout(() => {

                navigate("/my-orders");

            }, 1800);

        }

        catch (error) {

            console.error(error);

            setMessage(

                error.response?.data?.message ||

                "Failed to place order."

            );

        }

        finally {

            setLoading(false);

        }

    };
  
    return (

        <div className="page-container">

            <div className="checkout-header">

                <div>

                    <h1>🌿 Checkout</h1>

                    <p>
                        Complete your order below.
                    </p>

                </div>

                <Link
                    to="/cart"
                    className="continue-shopping"
                >
                    ← Back to Cart
                </Link>

            </div>

            {message && (
                <div className="checkout-message">
                    {message}
                </div>
            )}

            {cart.length === 0 ? (

                <div className="empty-cart">

                    <div className="empty-cart-icon">
                        🥬
                    </div>

                    <h2>Your basket is empty</h2>

                    <p>
                        Browse fresh produce and start shopping.
                    </p>

                    <Link
                        to="/"
                        className="btn btn-primary"
                    >
                        Browse Products
                    </Link>

                </div>

            ) : (

                <div className="checkout-layout">

                    <div className="checkout-left">

                        <div className="checkout-card">

                            <h2>Customer Information</h2>

                            <form
                                onSubmit={handleSubmit}
                                className="checkout-form"
                            >

                                <label>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                />

                                <label>
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                />

                                <label>
                                    Pickup Location
                                </label>

                                <input
                                    type="text"
                                    name="delivery_address"
                                    value={formData.delivery_address}
                                    onChange={handleChange}
                                    placeholder="Enter pickup location"
                                    required
                                />

                                <button
                                    type="submit"
                                    className="btn btn-primary checkout-btn"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Creating Order..."
                                        : "Place Order"}
                                </button>

                            </form>

                        </div>

                    </div>

                    <aside className="checkout-summary">

                        <h2>Order Summary</h2>

                        {cart.map((item) => (

                            <div
                                key={item.id}
                                className="summary-item"
                            >

                                <div>

                                    <strong>
                                        {item.name}
                                    </strong>

                                    <p>
                                        {item.quantity} × KSh {item.price}
                                    </p>

                                </div>

                                <span>
                                    KSh {item.quantity * item.price}
                                </span>

                            </div>

                        ))}

                        <hr />

                        <div className="summary-row">

                            <span>Items</span>

                            <span>{totalItems}</span>

                        </div>

                        <div className="summary-row">

                            <span>Pickup</span>

                            <span>Free</span>

                        </div>

                        <div className="summary-total">

                            <span>Total</span>

                            <span>KSh {total}</span>

                        </div>

                    </aside>

                </div>

            )}

        </div>

    );

}

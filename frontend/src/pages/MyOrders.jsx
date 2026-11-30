import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/orderService";

import "../styles/myOrders.css";

export default function MyOrders() {

    const [orders, setOrders] = useState([]);

    const loadOrders = async () => {
        try {
            const data = await getMyOrders();
            setOrders(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        void (async () => {
            await loadOrders();
        })();
    }, []);

    const statusBadge = (status) => {

        switch (status) {

            case "pending":
                return "badge pending";

            case "accepted":
                return "badge accepted";

            case "preparing":
                return "badge preparing";

            case "ready_for_pickup":
                return "badge ready";

            case "collected":
                return "badge collected";

            case "cancelled":
                return "badge cancelled";

            default:
                return "badge";

        }

    };

    return (

        <div className="page-container">

            <div className="orders-header">

                <div>

                    <h1>📦 My Orders</h1>

                    <p>
                        Track every order you've placed.
                    </p>

                </div>

            </div>

            {orders.length === 0 ? (

                <div className="empty-orders">

                    <div className="empty-icon">
                        🥬
                    </div>

                    <h2>No Orders Yet</h2>

                    <p>
                        Fresh vegetables are waiting for you.
                    </p>

                    <Link
                        to="/"
                        className="btn btn-primary"
                    >
                        Start Shopping
                    </Link>

                </div>

            ) : (

                <div className="orders-list">

                    {orders.map((order) => (

                        <div
                            key={order.id}
                            className="order-card"
                        >

                            <div className="order-top">

                                <div>

                                    <h2>
                                        Order #{order.id}
                                    </h2>

                                    <p>
                                        {new Date(
                                            order.created_at
                                        ).toLocaleString()}
                                    </p>

                                </div>

                                <span
                                    className={statusBadge(
                                        order.order_status
                                    )}
                                >
                                    {order.order_status.replaceAll(
                                        "_",
                                        " "
                                    )}
                                </span>

                            </div>

                            <div className="order-details">

                                <div>

                                    <label>Total</label>

                                    <strong>
                                        KSh {order.total_amount}
                                    </strong>

                                </div>

                                <div>

                                    <label>Payment</label>

                                    <strong>
                                        {order.payment_status}
                                    </strong>

                                </div>

                                <div>

                                    <label>Pickup</label>

                                    <strong>
                                        {order.delivery_address}
                                    </strong>

                                </div>

                            </div>

                            <div className="timeline">

                                <div className={`step ${order.order_status !== "pending" ? "done" : "active"}`}>
                                    Received
                                </div>

                                <div className={`step ${
                                    ["accepted","preparing","ready_for_pickup","collected"].includes(order.order_status)
                                    ? "done"
                                    : ""
                                }`}>
                                    Accepted
                                </div>

                                <div className={`step ${
                                    ["preparing","ready_for_pickup","collected"].includes(order.order_status)
                                    ? "done"
                                    : ""
                                }`}>
                                    Preparing
                                </div>

                                <div className={`step ${
                                    ["ready_for_pickup","collected"].includes(order.order_status)
                                    ? "done"
                                    : ""
                                }`}>
                                    Ready
                                </div>

                                <div className={`step ${
                                    order.order_status === "collected"
                                    ? "done"
                                    : ""
                                }`}>
                                    Collected
                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

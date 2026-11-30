import { useEffect, useState } from "react";

import {
  getIncomingOrders,
  updateOrderStatus,
  getOrderDetails,
} from "../services/orderService";

import socket from "../services/socket";

import { toast } from "react-toastify";

import "../styles/incomingOrders.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "") || window.location.origin;

export default function IncomingOrders() {

  const [orders, setOrders] = useState([]);

  const [orderItems, setOrderItems] = useState({});

  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {

    try {

      const data = await getIncomingOrders();

      setOrders(data);

    } catch (error) {

      console.error(error);

      toast.error("Failed to load incoming orders.");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    void (async () => {
      await loadOrders();
    })();

    socket.on("newOrder", () => {

      loadOrders();

      toast.success("📦 New Order Received");

    });

    socket.on("orderUpdated", () => {

      loadOrders();

    });

    socket.on("stockUpdated", () => {

      loadOrders();

    });

    return () => {

      socket.off("newOrder");

      socket.off("orderUpdated");

      socket.off("stockUpdated");

    };

  }, []);

  const handleStatus = async (id, status) => {

    try {

      await updateOrderStatus(id, status);

      toast.success("Order updated successfully.");

      loadOrders();

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Failed to update order."
      );

    }

  };

  const loadOrderItems = async (orderId) => {

    if (orderItems[orderId]) {

      setOrderItems((prev) => ({

        ...prev,

        [orderId]: null,

      }));

      return;

    }

    try {

      const items = await getOrderDetails(orderId);

      setOrderItems((prev) => ({

        ...prev,

        [orderId]: items,

      }));

    } catch (error) {

      console.error(error);

    }

  };

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.order_status === "pending"
  ).length;

  const acceptedOrders = orders.filter(
    (order) => order.order_status === "accepted"
  ).length;

  const preparingOrders = orders.filter(
    (order) => order.order_status === "preparing"
  ).length;

  const readyOrders = orders.filter(
    (order) => order.order_status === "ready_for_pickup"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.order_status === "collected"
  ).length;

  const getStatusClass = (status) => {

    switch (status) {

      case "pending":
        return "status-pending";

      case "accepted":
        return "status-accepted";

      case "preparing":
        return "status-preparing";

      case "ready_for_pickup":
        return "status-ready";

      case "collected":
        return "status-completed";

      case "cancelled":
        return "status-cancelled";

      default:
        return "";

    }

  };

  if (loading) {

    return (

      <div className="incoming-container">

        <div className="loading-card">

          <h2>Loading Incoming Orders...</h2>

        </div>

      </div>

    );

  }

  return ( <div className="incoming-container">

  <div className="incoming-header">

    <div>

      <span className="dashboard-tag">
        📦 Orders Management
      </span>

      <h1>Incoming Orders</h1>

      <p>
        View, manage and update customer orders in
        real time.
      </p>

    </div>

  </div>

  <div className="stats-grid">

    <div className="stat-card">

      <h2>{totalOrders}</h2>

      <span>Total Orders</span>

    </div>

    <div className="stat-card pending">

      <h2>{pendingOrders}</h2>

      <span>Pending</span>

    </div>

    <div className="stat-card accepted">

      <h2>{acceptedOrders}</h2>

      <span>Accepted</span>

    </div>

    <div className="stat-card preparing">

      <h2>{preparingOrders}</h2>

      <span>Preparing</span>

    </div>

    <div className="stat-card ready">

      <h2>{readyOrders}</h2>

      <span>Ready</span>

    </div>

    <div className="stat-card completed">

      <h2>{completedOrders}</h2>

      <span>Completed</span>

    </div>

  </div>

  {orders.length === 0 ? (

    <div className="empty-orders">

      <h3>No Incoming Orders</h3>

      <p>
        New customer orders will appear here.
      </p>

    </div>

  ) : (

    <div className="orders-list">

      {orders.map((order) => (

        <div
          key={order.id}
          className="order-card"
        >

          <div className="order-header">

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
              className={`status-badge ${getStatusClass(
                order.order_status
              )}`}
            >
              {order.order_status.replaceAll(
                "_",
                " "
              )}
            </span>

          </div>

          <div className="order-summary">

            <div className="summary-item">

              <span>Total</span>

              <strong>
                KSh {order.total_amount}
              </strong>

            </div>

            <div className="summary-item">

              <span>Pickup Location</span>

              <strong>
                {order.delivery_address}
              </strong>

            </div>

          </div>

          <div className="order-actions">

  <button
    className="view-btn"
    onClick={() => loadOrderItems(order.id)}
  >
    {orderItems[order.id]
      ? "Hide Items"
      : "View Items"}
  </button>

  {order.order_status === "pending" && (
    <>
      <button
        className="accept-btn"
        onClick={() =>
          handleStatus(order.id, "accepted")
        }
      >
        Accept
      </button>

      <button
        className="reject-btn"
        onClick={() =>
          handleStatus(order.id, "cancelled")
        }
      >
        Reject
      </button>
    </>
  )}

  {order.order_status === "accepted" && (
    <button
      className="prepare-btn"
      onClick={() =>
        handleStatus(order.id, "preparing")
      }
    >
      Start Preparing
    </button>
  )}

  {order.order_status === "preparing" && (
    <button
      className="ready-btn"
      onClick={() =>
        handleStatus(order.id, "ready_for_pickup")
      }
    >
      Ready for Pickup
    </button>
  )}

  {order.order_status === "ready_for_pickup" && (
    <button
      className="complete-btn"
      onClick={() =>
        handleStatus(order.id, "collected")
      }
    >
      Mark Collected
    </button>
  )}

</div>

          {orderItems[order.id] && (

            <div className="order-items">

              <h3>Order Items</h3>

              {orderItems[order.id].map(
                (item) => {

                  const imageSrc =
                    item.image_url
                      ? `${API_URL}${item.image_url}`
                      : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";

                  return (

                    <div
                      key={item.id}
                      className="order-item"
                    >

                      <img
                        src={imageSrc}
                        alt={item.name}
                        className="order-item-image"
                        onError={(e) => {
                          e.target.src =
                            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";
                        }}
                      />

                      <div className="order-item-info">

                        <h4>
                          {item.name}
                        </h4>

                        <p>
                          Quantity:
                          <strong>
                            {" "}
                            {item.quantity}
                          </strong>
                        </p>

                        <p>
                          Unit Price:
                          <strong>
                            {" "}
                            KSh {item.unit_price}
                          </strong>
                        </p>

                      </div>

                      <div className="subtotal-box">

                        <span>Subtotal</span>

                        <strong>
                          KSh {item.subtotal}
                        </strong>

                      </div>

                    </div>

                  );

                }
              )}

            </div>

          )}

          </div>
        ))}
      </div>
    )}
  </div>
  );
}
import { useEffect, useState } from "react";
import { FaBoxes, FaStore, FaUsers, FaShoppingBasket, FaCoins } from "react-icons/fa";
import api from "../services/api";
import "../styles/dashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, mamas: 0, products: 0, orders: 0, revenue: 0 });
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("users");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/admin/stats"), api.get("/admin/users"), api.get("/admin/orders")])
      .then(([statsResponse, usersResponse, ordersResponse]) => {
        if (!active) return;
        setStats(statsResponse.data);
        setUsers(usersResponse.data);
        setOrders(ordersResponse.data);
      })
      .catch((error) => console.error(error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const roleCount = (role) => users.filter((user) => user.role === role).length;

  return <main className="app-dashboard admin-dashboard">
    <section className="app-dashboard-hero">
      <div><span>ADMIN CONTROL</span><h1>MbogaDrop Operations</h1><p>Monitor users, vendors, stock and marketplace orders.</p></div>
    </section>

    <section className="app-stat-grid">
      <article><span><FaUsers /></span><div><strong>{stats.users}</strong><p>Registered users</p></div></article>
      <article><span><FaStore /></span><div><strong>{stats.mamas}</strong><p>Mama Mbogas</p></div></article>
      <article><span><FaBoxes /></span><div><strong>{stats.products}</strong><p>Products</p></div></article>
      <article><span><FaShoppingBasket /></span><div><strong>{stats.orders}</strong><p>Total orders</p></div></article>
    </section>

    <section className="app-panel">
      <div className="app-panel-tabs"><button type="button" className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Users</button><button type="button" className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>Orders</button></div>
      {loading ? <div className="app-empty">Loading administration data...</div> : tab === "users" ? <div className="admin-list"><div className="admin-role-summary"><span>Customers <strong>{roleCount("customer")}</strong></span><span>Mama Mbogas <strong>{roleCount("mama_mboga")}</strong></span><span>Produce vendors <strong>{roleCount("produce_vendor")}</strong></span><span>Admins <strong>{roleCount("admin")}</strong></span></div>{users.map((user) => <article className="admin-row" key={user.id}><div><strong>{user.full_name}</strong><small>{user.phone}</small></div><span className={`role-chip role-${user.role}`}>{user.role.replaceAll("_", " ")}</span><span>{user.location || "No location"}</span><time>{new Date(user.created_at).toLocaleDateString()}</time></article>)}</div> : <div className="admin-list">{orders.length === 0 ? <div className="app-empty"><FaShoppingBasket /><h3>No marketplace orders</h3></div> : orders.map((order) => <article className="admin-row" key={order.id}><div><strong>Order #{order.id}</strong><small>{order.delivery_address}</small></div><span>KSh {Number(order.total_amount).toLocaleString("en-KE")}</span><span className="role-chip">{order.order_status}</span><span>{order.payment_status}</span></article>)}</div>}
    </section>
  </main>;
}

import { useEffect, useState } from "react";
import { FaBoxes, FaSeedling, FaTruck, FaCoins } from "react-icons/fa";
import api from "../services/api";
import "../styles/dashboard.css";

export default function ProduceDashboard() {
  const user = (() => { try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; } })();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/products").then(({ data }) => { if (active) setProducts(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setProducts([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const totalUnits = products.reduce((sum, item) => sum + Number(item.stock_quantity || 0), 0);
  const totalValue = products.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.stock_quantity || 0), 0);

  return <main className="produce-dashboard app-dashboard">
    <section className="app-dashboard-hero">
      <div><span>PRODUCE SUPPLIER</span><h1>Good morning, {user?.full_name?.split(" ")[0] || "Vendor"}</h1><p>Monitor wholesale produce, stock levels and incoming supply demand.</p></div>
      <button type="button" onClick={() => document.getElementById("produce-stock")?.scrollIntoView({ behavior:"smooth" })}><FaTruck /> View Supply Stock</button>
    </section>

    <section className="app-stat-grid">
      <article><span><FaSeedling /></span><div><strong>{products.length}</strong><p>Listed produce</p></div></article>
      <article><span><FaBoxes /></span><div><strong>{totalUnits}</strong><p>Units available</p></div></article>
      <article><span><FaCoins /></span><div><strong>KSh {totalValue.toLocaleString("en-KE")}</strong><p>Stock value</p></div></article>
      <article><span><FaTruck /></span><div><strong>Active</strong><p>Supply status</p></div></article>
    </section>

    <section className="app-panel" id="produce-stock">
      <div className="app-panel-head"><div><span>AVAILABLE SUPPLY</span><h2>Produce Inventory</h2></div><p>{products.length} items</p></div>
      {loading ? <div className="app-empty">Loading produce inventory...</div> : products.length === 0 ? <div className="app-empty"><FaBoxes /><h3>No supply listings</h3><p>Produce listings will appear here when vendors add stock.</p></div> : <div className="produce-table-wrap"><table className="produce-table"><thead><tr><th>Produce</th><th>Vendor</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead><tbody>{products.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.description || "Fresh produce"}</small></td><td>{item.business_name || "Local supplier"}</td><td>KSh {Number(item.price).toLocaleString("en-KE")}/{item.unit}</td><td>{item.stock_quantity} {item.unit}</td><td><span className={Number(item.stock_quantity) <= 5 ? "status-warning" : "status-live"}>{Number(item.stock_quantity) <= 5 ? "Low stock" : "Available"}</span></td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}

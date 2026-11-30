import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaLeaf, FaSearch, FaShoppingBasket } from "react-icons/fa";
import api from "../services/api";
import "../styles/mboga.css";

const fallbacks = [
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=900&q=85",
];

export default function MbogaHome() {
  const [signedIn] = useState(() => Boolean(localStorage.getItem("token") && localStorage.getItem("user")));
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(signedIn);

  useEffect(() => {
    if (!signedIn) return;

    let active = true;
    api.get("/products").then(({ data }) => { if (active) setProducts(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setProducts([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [signedIn]);

  const filtered = useMemo(() => products.filter((product) => `${product.name} ${product.description || ""}`.toLowerCase().includes(search.toLowerCase())), [products, search]);

  return <main className="mboga-page">
    <section className="mboga-hero">
      <div><span className="mboga-eyebrow"><FaLeaf /> Fresh from local sellers</span><h1>Fresh produce,<br /><em>delivered with care.</em></h1><p>Shop vegetables and groceries directly from trusted Mama Mbogas near you.</p>
        <form className="mboga-search" onSubmit={(event) => { event.preventDefault(); document.getElementById("fresh-products")?.scrollIntoView({ behavior: "smooth" }); }}><FaSearch /><input aria-label="Search produce" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tomatoes, sukuma, onions..." /><button type="submit">Search</button></form>
      </div>
      <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=90" alt="Fresh market produce" />
    </section>

    <section className="mboga-products" id="fresh-products">
      <div className="mboga-section-title">
        <div><span>MARKETPLACE</span><h2>Fresh near you</h2></div>
        <p>{signedIn ? `${filtered.length} products` : "Sign in required"}</p>
      </div>
      {!signedIn ? (
        <div className="mboga-state mboga-signin-state">
          <FaShoppingBasket />
          <h3>Sign in to view products</h3>
          <p>Create an account or sign in to browse fresh produce and place orders.</p>
          <Link className="mboga-state-button" to="/login">Sign in to continue</Link>
        </div>
      ) : loading ? (
        <div className="mboga-state">Loading fresh produce...</div>
      ) : filtered.length === 0 ? (
        <div className="mboga-state"><FaShoppingBasket /><h3>No produce found</h3><p>Try another search or check back later.</p></div>
      ) : (
        <div className="mboga-grid">
          {filtered.map((product, index) => {
            const image = product.image_url ? `${window.location.origin}${product.image_url}` : fallbacks[index % fallbacks.length];
            return <Link className="mboga-product" key={product.id} to={`/products/${product.id}`}><img src={image} alt={product.name} /><div><small>{product.business_name || "Local seller"}</small><h3>{product.name}</h3><p><strong>KSh {Number(product.price).toLocaleString("en-KE")}</strong><span>/ {product.unit}</span><b><FaArrowRight /></b></p></div></Link>;
          })}
        </div>
      )}
    </section>

    <section className="mboga-promo"><div><span>SHOP LOCAL</span><h2>Meet trusted Mama Mbogas</h2><p>Find sellers around your location and see what is fresh today.</p></div><Link to="/mama-mbogas">Browse Mama Mbogas <FaArrowRight /></Link></section>
  </main>;
}

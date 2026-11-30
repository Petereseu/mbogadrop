import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaBars, FaLeaf, FaShoppingCart, FaStore, FaTimes, FaUser } from "react-icons/fa";
import "../styles/mboga.css";

export default function MbogaNavbar() {
  const navigate = useNavigate();
  let user = null;
  let cartCount = 0;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
    cartCount = (JSON.parse(localStorage.getItem("cart") || "[]")).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  } catch { /* Local storage may be unavailable in private browsing. */ }

  const dashboard = user?.role === "mama_mboga" ? "/dashboard" : user?.role === "produce_vendor" ? "/produce-dashboard" : user?.role === "admin" ? "/admin" : "/mama-mbogas";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    window.addEventListener("resize", closeMenu);
    return () => window.removeEventListener("resize", closeMenu);
  }, []);

  return <header className="mboga-nav">
    <div className="mboga-nav-inner">
      <Link className="mboga-brand" to="/" onClick={() => setMenuOpen(false)}>
        <span><FaLeaf /></span>Mboga<span>Drop</span>
      </Link>
      <button className="mboga-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>
      <nav className={menuOpen ? "mboga-nav-open" : ""}>
        <NavLink to="/" onClick={() => setMenuOpen(false)}>Marketplace</NavLink>
        {user?.role === "customer" && <><NavLink to="/mama-mbogas" onClick={() => setMenuOpen(false)}>Mama Mbogas</NavLink><NavLink to="/my-orders" onClick={() => setMenuOpen(false)}>My Orders</NavLink></>}
        {user?.role === "mama_mboga" && <NavLink to="/incoming-orders" onClick={() => setMenuOpen(false)}>Incoming Orders</NavLink>}
        {user && <NavLink to={dashboard} onClick={() => setMenuOpen(false)}><FaStore /> Dashboard</NavLink>}
      </nav>
      <div className="mboga-nav-actions">
        <Link className="mboga-cart" to="/cart" aria-label={`Cart with ${cartCount} items`} onClick={() => setMenuOpen(false)}>
          <FaShoppingCart /><b>{cartCount}</b>
        </Link>
        {user ? <button type="button" onClick={logout}><FaUser /> Sign out</button> : <Link className="mboga-signin" to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>}
      </div>
    </div>
  </header>;
}

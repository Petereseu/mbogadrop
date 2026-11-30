import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaLeaf, FaShoppingCart, FaStore, FaUser } from "react-icons/fa";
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

  return <header className="mboga-nav"><div className="mboga-nav-inner">
    <Link className="mboga-brand" to="/"><span><FaLeaf /></span>Mboga<span>Drop</span></Link>
    <nav><NavLink to="/">Marketplace</NavLink>{user?.role === "customer" && <NavLink to="/mama-mbogas">Mama Mbogas</NavLink>}{user && <NavLink to={dashboard}><FaStore /> Dashboard</NavLink>}</nav>
    <div className="mboga-nav-actions"><Link className="mboga-cart" to="/cart"><FaShoppingCart /><b>{cartCount}</b></Link>{user ? <button onClick={logout}><FaUser /> Sign out</button> : <Link className="mboga-signin" to="/login">Sign in</Link>}</div>
  </div></header>;
}

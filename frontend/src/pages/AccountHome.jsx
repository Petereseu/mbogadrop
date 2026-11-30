import { Link } from "react-router-dom";
import { FaHeart, FaShieldAlt } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";
import "../styles/dashboards.css";

export default function AccountHome() {
  const { user } = useAuth();
  return <main className="dashboard-page"><div className="dashboard-heading"><span className="account-kicker">SEEKER ACCOUNT</span><h1>Welcome, {user?.full_name?.split(" ")[0]}</h1><p>Keep your search organized and make your next viewing with confidence.</p></div><div className="account-tiles"><Link to="/saved"><span><FaHeart/></span><strong>Your saved homes</strong><small>Compare your shortlisted places.</small></Link><div><span><FaShieldAlt/></span><strong>House hunting safely</strong><small>Visit in person, confirm the advertiser's authority, and agree on the full costs before paying.</small></div></div><section className="account-profile"><h2>Account details</h2><dl><div><dt>Name</dt><dd>{user?.full_name}</dd></div><div><dt>Phone</dt><dd>{user?.phone}</dd></div><div><dt>Email</dt><dd>{user?.email || "Not provided"}</dd></div><div><dt>Account type</dt><dd>Home seeker</dd></div></dl><p>To update your contact details, contact NairoHunt support.</p></section></main>;
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { useAuth } from "../hooks/useAuth";
import "../styles/accounts.css";

function destination(role) { return role === "admin" ? "/admin" : role === "advertiser" ? "/advertiser" : "/account"; }

export default function Login() {
  const [identifier, setIdentifier] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); const location = useLocation(); const auth = useAuth();
  const submit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const result = await loginUser({ identifier, password });
      auth.login(result.user);
      const intended = location.state?.from?.pathname;
      navigate(intended && intended !== "/login" ? intended : destination(result.user.role), { replace: true });
    } catch (requestError) { setError(requestError.response?.data?.message || "We couldn't sign you in. Check your connection and try again."); }
    finally { setLoading(false); }
  };

  return <main className="account-page"><div className="account-aside"><Link className="account-brand" to="/">Nairo<span>Hunt</span></Link><h1>Find your place<br/>in Nairobi.</h1><p>Search local homes with clearer costs and direct advertiser contact.</p><div className="account-aside-note">A home search should start with useful information and a safe viewing.</div></div><section className="account-panel"><div className="account-card"><span className="account-kicker">WELCOME BACK</span><h2>Sign in to NairoHunt</h2><p>Access your saved homes, enquiries or listing tools.</p>{error && <div className="account-error" role="alert">{error}</div>}
    <form onSubmit={submit} className="account-form"><label htmlFor="login-identifier">Phone number or email</label><input id="login-identifier" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required placeholder="07… or name@example.com"/><label htmlFor="login-password">Password</label><input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={10}/><button className="account-submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button></form>
    <p className="account-switch">New to NairoHunt? <Link to="/register">Create an account</Link></p><small className="account-hint">Password recovery has not been enabled yet. Contact your NairoHunt administrator for account access help.</small></div></section></main>;
}

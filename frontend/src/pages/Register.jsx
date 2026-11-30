import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { registerUser } from "../services/authService";
import { useAuth } from "../hooks/useAuth";
import "../styles/accounts.css";

export default function Register() {
  const [search] = useSearchParams(); const [form, setForm] = useState({ full_name: "", phone: "", email: "", password: "", role: search.get("role") === "advertiser" ? "advertiser" : "seeker", advertiser_type: "landlord", location: "" });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const navigate = useNavigate(); const auth = useAuth();
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const result = await registerUser(form); auth.login(result.user);
      navigate(result.user.role === "advertiser" ? "/advertiser" : "/account", { replace: true });
    } catch (requestError) { setError(requestError.response?.data?.message || "We couldn't create your account. Check the connection and try again."); }
    finally { setLoading(false); }
  };
  return <main className="account-page"><div className="account-aside"><Link className="account-brand" to="/">Nairo<span>Hunt</span></Link><h1>Welcome to<br/>a clearer hunt.</h1><p>Join a neighbourhood-first rental marketplace built for useful details and safer decisions.</p><div className="account-aside-note">Use one account to save your search, list a home or manage your rentals.</div></div><section className="account-panel"><div className="account-card register-card"><span className="account-kicker">GET STARTED</span><h2>Create your account</h2><p>Choose how you want to use NairoHunt.</p>{error && <div className="account-error" role="alert">{error}</div>}
    <form onSubmit={submit} className="account-form"><label htmlFor="register-role">I want to</label><select id="register-role" name="role" value={form.role} onChange={change}><option value="seeker">Find a home</option><option value="advertiser">Advertise rental homes</option></select>{form.role === "advertiser" && <><label htmlFor="advertiser-type">I am a</label><select id="advertiser-type" name="advertiser_type" value={form.advertiser_type} onChange={change}><option value="landlord">Landlord</option><option value="agent">Property agent</option><option value="property_manager">Property manager</option><option value="caretaker">Caretaker with permission</option></select></>}
      <label htmlFor="register-name">Full name</label><input id="register-name" name="full_name" autoComplete="name" value={form.full_name} onChange={change} required minLength={2} maxLength={120}/><label htmlFor="register-phone">Phone number</label><input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="07… or +254…" value={form.phone} onChange={change} required/><label htmlFor="register-email">Email <span>(optional)</span></label><input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={change}/><label htmlFor="register-area">Home area <span>(optional)</span></label><input id="register-area" name="location" placeholder="Estate or town" value={form.location} onChange={change} maxLength={120}/><label htmlFor="register-password">Password</label><input id="register-password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} required minLength={10} maxLength={128}/><small className="password-hint">Use at least 10 characters.</small><button className="account-submit" disabled={loading}>{loading ? "Creating account…" : form.role === "advertiser" ? "Create advertiser account" : "Create seeker account"}</button></form>
    <p className="account-switch">Already have an account? <Link to="/login">Sign in</Link></p><small className="account-hint">By creating an account, you agree to use accurate information and follow our marketplace safety rules.</small></div></section></main>;
}

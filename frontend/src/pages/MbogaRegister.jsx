import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

export default function MbogaRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", phone: "", password: "", role: "customer", location: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventEvent?.(); event.preventDefault(); setError(""); setLoading(true);
    try { const data = await registerUser(form); localStorage.setItem("token", data.token); localStorage.setItem("user", JSON.stringify(data.user)); navigate(data.user.role === "customer" ? "/mama-mbogas" : data.user.role === "mama_mboga" ? "/dashboard" : "/produce-dashboard", { replace: true }); }
    catch (requestError) { setError(requestError.response?.data?.message || "Registration failed. Please try again."); }
    finally { setLoading(false); }
  };
  return <main className="mboga-auth"><section><span>MbogaDrop</span><h1>Join your local<br />fresh market.</h1><p>Create a customer or vendor account in minutes.</p></section><form onSubmit={submit}><h2>Create account</h2>{error && <div className="mboga-error">{error}</div>}<label>Full name<input name="full_name" value={form.full_name} onChange={change} required /></label><label>Phone number<input name="phone" type="tel" value={form.phone} onChange={change} required /></label><label>Password<input name="password" type="password" minLength="8" value={form.password} onChange={change} required /></label><label>Account type<select name="role" value={form.role} onChange={change}><option value="customer">Customer</option><option value="mama_mboga">Mama Mboga</option><option value="produce_vendor">Produce vendor</option></select></label><label>Location<input name="location" value={form.location} onChange={change} placeholder="e.g. Roysambu" required /></label><button disabled={loading}>{loading ? "Creating account..." : "Create account"}</button><p>Already registered? <Link to="/login">Sign in</Link></p></form></main>;
}

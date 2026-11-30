import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

export default function MbogaLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    try { const data = await loginUser(form); localStorage.setItem("token", data.token); localStorage.setItem("user", JSON.stringify(data.user)); const role = data.user.role; navigate(role === "mama_mboga" ? "/dashboard" : role === "produce_vendor" ? "/produce-dashboard" : role === "admin" ? "/admin" : "/mama-mbogas", { replace: true }); }
    catch (requestError) { setError(requestError.response?.data?.message || "Login failed. Please try again."); }
    finally { setLoading(false); }
  };
  return <main className="mboga-auth"><section><span>MbogaDrop</span><h1>Fresh food,<br />delivered faster.</h1><p>Buy from trusted local Mama Mbogas and produce vendors.</p></section><form onSubmit={submit}><h2>Welcome back</h2><p>Sign in to continue shopping.</p>{error && <div className="mboga-error">{error}</div>}<label>Phone number<input name="phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label><label>Password<input name="password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label><button disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button><p>New to MbogaDrop? <Link to="/register">Create account</Link></p></form></main>;
}

import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaHeart, FaHome } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import "../styles/navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const [installPrompt, setInstallPrompt] = useState(null); const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [installed, setInstalled] = useState(() => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
  const [savedCount, setSavedCount] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nairohunt-saved") || "[]").length; } catch { return 0; }
  });

  useEffect(() => {
    const capturePrompt = (event) => { event.preventDefault(); setInstallPrompt(event); };
    const markInstalled = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", capturePrompt); window.addEventListener("appinstalled", markInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", capturePrompt); window.removeEventListener("appinstalled", markInstalled); };
  }, []);

  useEffect(() => {
    const refresh = async () => {
      if (user?.role === "seeker") {
        try { const { data } = await api.get("/properties/saved/ids"); setSavedCount(data.ids.length); }
        catch { /* Keep the local visitor count if the database is offline. */ }
      } else if (!user) {
        try { setSavedCount(JSON.parse(localStorage.getItem("nairohunt-saved") || "[]").length); } catch { setSavedCount(0); }
      }
    };
    refresh(); window.addEventListener("nairohunt:saved", refresh);
    return () => window.removeEventListener("nairohunt:saved", refresh);
  }, [user]);

  const install = async () => {
    if (!installPrompt) { setShowInstallHelp((open) => !open); return; }
    await installPrompt.prompt(); const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setInstallPrompt(null);
  };
  const signOut = async () => { await logout(); navigate("/"); };

  return <header className="site-header"><div className="nav-inner">
    <Link className="brand" to="/" aria-label="NairoHunt home"><span className="brand-mark"><FaHome aria-hidden="true"/></span><span>Nairo<span className="brand-accent">Hunt</span><small>Find a place to call home</small></span></Link>
    <nav className="primary-nav" aria-label="Main navigation"><NavLink to="/">Find a home</NavLink>{user?.role === "seeker" && <NavLink to="/saved" className="saved-nav"><FaHeart aria-hidden="true"/> Saved <span>{savedCount}</span></NavLink>}{user?.role === "advertiser" && <NavLink to="/advertiser">My listings</NavLink>}{user?.role === "admin" && <NavLink to="/admin">Moderation</NavLink>}</nav>
    {!installed && <button className="install-app" onClick={install}>Install app <span aria-hidden="true">↓</span></button>}
    {!user && <Link className="list-home" to="/register?role=advertiser">List your property <span aria-hidden="true">↗</span></Link>}
    {user && <div className="nav-account"><Link to="/account" className="nav-user"><span className="nav-user-avatar" aria-hidden="true">{user.full_name?.slice(0, 1)?.toUpperCase() || "N"}</span><span>{user.full_name?.split(" ")[0]}<small>{user.role === "seeker" ? "Home seeker" : user.role === "advertiser" ? "Advertiser" : "Administrator"}</small></span></Link><button className="nav-signout" onClick={signOut}>Sign out</button></div>}
  </div>{showInstallHelp && <div className="install-help"><button onClick={() => setShowInstallHelp(false)} aria-label="Close install instructions">×</button><strong>Add NairoHunt to your home screen</strong><p>On iPhone or iPad: tap Share, then “Add to Home Screen.” On Android: open the browser menu and choose “Install app” or “Add to Home screen.”</p></div>}</header>;
}

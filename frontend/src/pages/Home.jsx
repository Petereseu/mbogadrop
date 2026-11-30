import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowRight, FaBath, FaBed, FaCheckCircle, FaHeart, FaMapMarkerAlt, FaSlidersH } from "react-icons/fa";
import { properties as demoHomes, formatRent } from "../data/properties";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

function PropertyCard({ home, saved, toggleSaved }) {
  return <article className="property-card"><Link to={`/homes/${home.id}`} className="property-photo"><img src={home.image || "/icons/nairohunt.svg"} alt={`Rental home: ${home.title}`} /><span className="photo-tag">For rent</span></Link>
    <button type="button" className={`favorite ${saved ? "is-saved" : ""}`} onClick={() => toggleSaved(home.id)} aria-label={saved ? `Remove ${home.title} from saved homes` : `Save ${home.title}`} aria-pressed={saved}><FaHeart aria-hidden="true" /></button>
    <div className="card-body"><div className="card-location"><FaMapMarkerAlt aria-hidden="true" /> {home.estate}, {home.town}</div><Link to={`/homes/${home.id}`} className="card-title">{home.title}</Link>
      <div className="card-meta"><span><FaBed aria-hidden="true" /> {home.bedrooms ? `${home.bedrooms} bed` : home.type}</span><span><FaBath aria-hidden="true" /> {home.bathrooms} bath</span><span>{home.type}</span></div>
      <div className="card-footer"><div><strong>{formatRent(home.rent)}</strong><small>/ month</small></div>{home.verified && <span className="verified"><FaCheckCircle aria-hidden="true" /> ID reviewed</span>}</div>
    </div>
  </article>;
}

function readSaved() { try { return JSON.parse(localStorage.getItem("nairohunt-saved") || "[]"); } catch { return []; } }

export default function Home({ savedOnly = false }) {
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL;
  const [query, setQuery] = useState(""); const [estate, setEstate] = useState(""); const [type, setType] = useState(""); const [maxRent, setMaxRent] = useState("");
  const [saved, setSaved] = useState(readSaved); const [homes, setHomes] = useState([]); const [loading, setLoading] = useState(true); const [loadingMore, setLoadingMore] = useState(false); const [hasMore, setHasMore] = useState(false); const [page, setPage] = useState(1); const [error, setError] = useState(""); const [demoMode, setDemoMode] = useState(false); const [refreshKey, setRefreshKey] = useState(0);
  const { user } = useAuth(); const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    if (user?.role === "seeker") api.get("/properties/saved/ids").then(({ data }) => { if (active) setSaved(data.ids); }).catch(() => {});
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    let active = true; const timer = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        if (savedOnly && user?.role === "seeker") {
          const { data } = await api.get("/properties/saved"); if (active) { setHomes(data.items); setHasMore(false); setPage(1); setDemoMode(false); }
        } else {
          const params = { q: query.trim() || undefined, estate: estate || undefined, type: type || undefined, maxRent: maxRent || undefined, page: 1, pageSize: 12 };
          const { data } = await api.get("/properties", { params }); let found = data.items;
          if (savedOnly) found = found.filter((home) => saved.includes(home.id) || saved.includes(String(home.id)));
          if (active) { setHomes(found); setPage(1); setHasMore(!savedOnly && data.total > data.page * data.pageSize); setDemoMode(false); }
        }
      } catch (requestError) {
        if (import.meta.env.DEV) {
          const term = query.toLowerCase(); let found = demoHomes.filter((home) => (!term || `${home.title} ${home.estate} ${home.town} ${home.type}`.toLowerCase().includes(term)) && (!estate || home.estate === estate) && (!type || home.type === type) && (!maxRent || home.rent <= Number(maxRent)));
          if (savedOnly) found = found.filter((home) => saved.includes(home.id));
          if (active) { setHomes(found); setPage(1); setHasMore(false); setDemoMode(true); }
        } else if (active) {
          setHomes([]); setError(requestError.response?.data?.message || "Homes are temporarily unavailable. Please try again shortly.");
        }
      } finally { if (active) setLoading(false); }
    }, 220);
    return () => { active = false; clearTimeout(timer); };
  }, [query, estate, type, maxRent, savedOnly, saved, user, refreshKey]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const params = { q: query.trim() || undefined, estate: estate || undefined, type: type || undefined, maxRent: maxRent || undefined, page: page + 1, pageSize: 12 };
      const { data } = await api.get("/properties", { params }); setHomes((current) => [...current, ...data.items]); setPage(data.page); setHasMore(data.total > data.page * data.pageSize);
    } catch { toast.error("Could not load more homes. Try again."); }
    finally { setLoadingMore(false); }
  };

  const visibleHomes = homes;
  const toggleSaved = async (id) => {
    if (user && user.role !== "seeker") { toast.info("Save homes with a seeker account."); return; }
    if (!user) {
      const current = readSaved(); const next = current.some((value) => String(value) === String(id)) ? current.filter((value) => String(value) !== String(id)) : [...current, id];
      localStorage.setItem("nairohunt-saved", JSON.stringify(next)); setSaved(next); window.dispatchEvent(new Event("nairohunt:saved"));
      toast.success(next.some((value) => String(value) === String(id)) ? "Saved on this device. Sign in to sync across devices." : "Removed from saved homes."); return;
    }
    try {
      const { data } = await api.post(`/properties/saved/${id}`);
      setSaved((current) => { const next = data.saved ? [...current, id] : current.filter((value) => String(value) !== String(id)); window.dispatchEvent(new Event("nairohunt:saved")); return next; });
      toast.success(data.saved ? "Home saved." : "Removed from saved homes.");
      if (savedOnly) { const { data: latest } = await api.get("/properties/saved"); setHomes(latest.items); }
    } catch (requestError) {
      if (requestError.response?.status === 401) navigate("/login"); else toast.error(requestError.response?.data?.message || "Could not save this home. Try again later.");
    }
  };

  return <main>
    {!savedOnly && <section className="hero"><div className="hero-shade"/><div className="hero-content"><span className="eyebrow"><span aria-hidden="true"/> NAIROBI RENTAL HOMES</span><h1>Your next place<br/>starts <em>here.</em></h1><p>Find a home that fits your life and your budget. Real neighbourhoods, clear costs, more confidence.</p>
      <form className="search-panel" role="search" onSubmit={(event) => { event.preventDefault(); document.getElementById("homes")?.scrollIntoView({ behavior: "smooth" }); }}><label className="search-location"><span>WHERE</span><input aria-label="Search by area or landmark" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Estate, town or landmark" /></label><label><span>PROPERTY TYPE</span><select aria-label="Filter by property type" value={type} onChange={(event) => setType(event.target.value)}><option value="">Any type</option>{["Single room", "Bedsitter", "Studio", "1 bedroom", "2 bedroom", "3+ bedroom", "Other"].map((value) => <option key={value}>{value}</option>)}</select></label><label><span>MAX. MONTHLY RENT</span><select aria-label="Maximum monthly rent" value={maxRent} onChange={(event) => setMaxRent(event.target.value)}><option value="">Any budget</option><option value="10000">KSh 10,000</option><option value="15000">KSh 15,000</option><option value="25000">KSh 25,000</option><option value="35000">KSh 35,000</option></select></label><button type="submit" className="search-button"><FaSlidersH aria-hidden="true"/> Find homes</button></form>
      <div className="hero-trust"><span><FaCheckCircle aria-hidden="true"/> Thoughtful listing details</span><span><FaCheckCircle aria-hidden="true"/> Clear monthly rent</span><span><FaCheckCircle aria-hidden="true"/> Talk directly to advertisers</span></div>
    </div></section>}
    <section className="listing-section" id="homes"><div className="listing-heading"><div><span className="eyebrow dark-eyebrow">{savedOnly ? "YOUR SHORTLIST" : "PLACES TO CALL HOME"}</span><h2>{savedOnly ? "Saved homes" : "Find your kind of home"}</h2><p>{savedOnly ? user ? "Your saved homes are linked to your account." : "Saved places on this device. Sign in to keep them on your account." : "Explore homes across Nairobi and nearby towns."}</p></div><span className="result-count" aria-live="polite">{loading ? "Loading homes…" : `${visibleHomes.length} ${visibleHomes.length === 1 ? "home" : "homes"}`}</span></div>
      {savedOnly && !user && <p className="local-saved-hint"><Link to="/login">Sign in</Link> to keep your shortlist when you switch devices.</p>}
      <div className="filter-row"><div className="estate-pills" aria-label="Filter by neighbourhood"><button className={!estate ? "selected" : ""} aria-pressed={!estate} onClick={() => setEstate("")}>All areas</button>{["Roysambu", "Kasarani", "Zimmerman", "Umoja 2", "Ruiru Town", "Juja"].map((value) => <button key={value} className={estate === value ? "selected" : ""} aria-pressed={estate === value} onClick={() => setEstate(estate === value ? "" : value)}>{value}</button>)}</div></div>
      {demoMode && <div className="demo-notice" role="status">Preview mode: these sample homes are for demonstration. Connect MySQL and restart the API to use live listings and accounts.</div>}
      {error && <div className="api-error" role="alert">{error}<button onClick={() => setRefreshKey((value) => value + 1)}>Try again</button></div>}
      {loading ? <div className="empty-state" role="status"><h3>Finding homes…</h3><p>Loading available listings.</p></div> : visibleHomes.length ? <><div className="property-grid">{visibleHomes.map((home) => <PropertyCard key={home.id} home={home} saved={saved.some((value) => String(value) === String(home.id))} toggleSaved={toggleSaved}/>)}</div>{hasMore && <div className="load-more"><button onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading…" : "Load more homes"}</button></div>}</> : !error && <div className="empty-state"><span><FaMapMarkerAlt aria-hidden="true"/></span><h3>{savedOnly ? "Your shortlist is empty" : "No homes match those filters yet"}</h3><p>{savedOnly ? "Save homes as you browse to compare them here." : "Try another area or raise your maximum rent to see more options."}</p>{savedOnly ? <Link to="/">Browse homes</Link> : <button onClick={() => { setEstate(""); setType(""); setMaxRent(""); setQuery(""); }}>Clear filters</button>}</div>}
    </section>
    {!savedOnly && <><section className="how-section" id="how-it-works"><div><span className="eyebrow dark-eyebrow">HOUSE HUNT WITH MORE CLARITY</span><h2>A better way to find your next home.</h2><p>Know the essentials before you arrange a visit. Always confirm availability, inspect the home and agree on costs directly before paying.</p></div><div className="how-steps"><div><b>01</b><span><strong>Search your way</strong><small>Choose a neighbourhood, home type and budget that work for you.</small></span></div><div><b>02</b><span><strong>Compare the details</strong><small>Review rent, deposit, amenities and advertiser information.</small></span></div><div><b>03</b><span><strong>Arrange a viewing</strong><small>Talk to the advertiser and see the property before making a decision.</small></span></div></div></section><section className="advertiser-cta"><div><strong>Have a home to rent?</strong><span>Reach people looking for their next place in Nairobi.</span></div><Link to={user?.role === "advertiser" ? "/advertiser" : "/register?role=advertiser"}>Start advertising <FaArrowRight aria-hidden="true"/></Link></section></>}
    <footer className="site-footer"><Link className="brand footer-brand" to="/"><span className="brand-mark">N</span><span>Nairo<span className="brand-accent">Hunt</span><small>Find a place to call home</small></span></Link><span>Find your next home with more confidence.</span>{supportEmail && <a href={`mailto:${supportEmail}`}>Contact us <FaArrowRight aria-hidden="true"/></a>}</footer>
  </main>;
}

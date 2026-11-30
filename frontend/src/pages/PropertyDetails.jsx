import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft, FaBath, FaBed, FaCheckCircle, FaHeart, FaMapMarkerAlt, FaShieldAlt } from "react-icons/fa";
import { properties as demoHomes, formatRent } from "../data/properties";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

function localSavedIds() { try { return JSON.parse(localStorage.getItem("nairohunt-saved") || "[]"); } catch { return []; } }

export default function PropertyDetails() {
  const { id } = useParams();
  return <PropertyDetailsView key={id} id={id} />;
}

function PropertyDetailsView({ id }) {
  const { user } = useAuth(); const [home, setHome] = useState(null); const [saved, setSaved] = useState(() => localSavedIds().some((value) => String(value) === String(id)));
  const [loading, setLoading] = useState(true); const [preview, setPreview] = useState(false); const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get(`/properties/${id}`).then(({ data }) => {
      if (active) { setHome(data.property); setPreview(false); }
    }).catch(() => {
      if (active && import.meta.env.DEV) {
        const demo = demoHomes.find((property) => String(property.id) === String(id)); setHome(demo || null); setPreview(Boolean(demo));
      } else if (active) setHome(null);
    }).finally(() => { if (active) setLoading(false); });
    if (user?.role === "seeker") api.get("/properties/saved/ids").then(({ data }) => setSaved(data.ids.some((value) => String(value) === String(id)))).catch(() => {});
    return () => { active = false; };
  }, [id, user]);

  if (loading) return <main className="detail-page"><div className="detail-wrap"><p role="status">Loading home details…</p></div></main>;
  if (!home) return <main className="not-found"><h1>Home not found</h1><p>This listing may have been removed or is no longer active.</p><Link to="/">Browse available homes</Link></main>;

  const save = async () => {
    if (user && user.role !== "seeker") { toast.info("Save homes with a seeker account."); return; }
    if (user?.role === "seeker" && !preview) {
      try { const { data } = await api.post(`/properties/saved/${id}`); setSaved(data.saved); window.dispatchEvent(new Event("nairohunt:saved")); toast.success(data.saved ? "Home saved to your account." : "Removed from saved homes."); }
      catch (error) { toast.error(error.response?.data?.message || "Could not save this home."); }
      return;
    }
    const current = localSavedIds(); const next = saved ? current.filter((value) => String(value) !== String(id)) : [...current, id];
    localStorage.setItem("nairohunt-saved", JSON.stringify(next)); setSaved(!saved); window.dispatchEvent(new Event("nairohunt:saved"));
    toast.success(preview ? "Saved on this device. Database sync is unavailable in preview mode." : !user ? "Saved on this device. Sign in to sync across devices." : "Removed from saved homes.");
  };

  const phone = String(home.advertiser_phone || home.phone || ""); const whatsapp = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${home.advertiser}, I found your ${home.title} listing on NairoHunt. Is it still available?` )}`;
  const contact = (channel) => { if (!preview) api.post(`/properties/${id}/enquiries`, { channel }).catch(() => {}); };
  const report = async (event) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    try {
      if (preview) throw new Error("preview");
      await api.post(`/properties/${id}/report`, { reason: form.get("reason"), details: form.get("details") });
      toast.success("Thanks. Your report has been received.");
    } catch {
      if (!import.meta.env.DEV) { toast.error("We could not send that report. Please try again."); return; }
      const reports = JSON.parse(localStorage.getItem("nairohunt-reports") || "[]"); reports.push({ propertyId: id, reason: form.get("reason"), details: form.get("details"), submittedAt: new Date().toISOString() }); localStorage.setItem("nairohunt-reports", JSON.stringify(reports)); toast.info("Preview mode: report saved only on this device; it has not reached the moderation team.");
    }
    setReportOpen(false);
  };

  return <main className="detail-page"><div className="detail-wrap"><Link className="back-link" to="/"><FaArrowLeft aria-hidden="true"/> Back to homes</Link>{preview && <div className="demo-notice" role="status">Example listing preview · availability and advertiser details are sample data.</div>}<div className="detail-grid"><div className="detail-main"><div className="detail-image"><img src={home.image || "/icons/nairohunt.svg"} alt={`Rental home: ${home.title}`}/><button type="button" className={`favorite detail-favorite ${saved ? "is-saved" : ""}`} onClick={save} aria-label={saved ? "Remove from saved homes" : "Save this home"} aria-pressed={saved}><FaHeart aria-hidden="true"/></button><span className="photo-tag">For rent</span></div><div className="detail-title-row"><div><div className="card-location"><FaMapMarkerAlt aria-hidden="true"/> {home.estate}, {home.town}</div><h1>{home.title}</h1></div><div className="detail-rent"><strong>{formatRent(home.rent)}</strong><span>/ month</span></div></div><div className="detail-meta"><span><FaBed aria-hidden="true"/> {home.bedrooms ? `${home.bedrooms} bedroom${home.bedrooms > 1 ? "s" : ""}` : home.type}</span><span><FaBath aria-hidden="true"/> {home.bathrooms} bathroom</span><span>{home.type}</span></div><section className="detail-section"><h2>About this home</h2><p>{home.description}</p></section><section className="detail-section"><h2>What it offers</h2><div className="amenity-list">{(home.amenities || []).map((item) => <span key={item}><FaCheckCircle aria-hidden="true"/> {item}</span>)}</div></section><div className="cost-note"><strong>Move-in costs</strong><span>Monthly rent: {formatRent(home.rent)}</span><span>Deposit: {home.deposit != null ? formatRent(home.deposit) : "Not supplied"}</span>{home.service_charge != null && <span>Service charge: {formatRent(home.service_charge)}</span>}{home.agency_fee != null && <span>Agency fee: {formatRent(home.agency_fee)}</span>}<small>Confirm all charges with the advertiser before arranging a viewing or paying.</small></div></div>
      <aside className="contact-card"><span className="eyebrow dark-eyebrow">LISTED BY</span><h2>{home.advertiser || "Property advertiser"}</h2>{home.verified && <span className="verified"><FaCheckCircle aria-hidden="true"/> Advertiser identity reviewed</span>}{!home.verified && <span className="unverified">Advertiser identity not reviewed</span>}{home.checked && <span className="verified"><FaCheckCircle aria-hidden="true"/> Property check recorded</span>}<p>Availability last confirmed {home.updated ? new Date(home.updated).toLocaleDateString() : "not provided"}. Please confirm it directly before visiting.</p>{phone && <><a className="contact-primary" href={whatsapp} target="_blank" rel="noreferrer" onClick={() => contact("whatsapp")}>Ask on WhatsApp <span>↗</span></a><a className="contact-secondary" href={`tel:${phone}`} onClick={() => contact("phone")}>Call advertiser</a></>}<div className="safety-note"><FaShieldAlt aria-hidden="true"/><span><strong>Stay safe while house hunting</strong><small>Visit in person. Confirm who you are dealing with. Never send a viewing or booking fee to an unverified advertiser.</small></span></div><button className="report-link" onClick={() => setReportOpen(true)}>Report this listing</button></aside></div></div>
    {reportOpen && <div className="modal-backdrop" onClick={() => setReportOpen(false)}><form className="report-modal" onSubmit={report} onClick={(event) => event.stopPropagation()}><button type="button" className="modal-close" onClick={() => setReportOpen(false)} aria-label="Close report form">×</button><span className="eyebrow dark-eyebrow">HELP KEEP LISTINGS TRUSTWORTHY</span><h2>Report this listing</h2><p>Tell us what seems wrong so this listing can be checked.</p><label>Reason<select name="reason" required defaultValue=""><option value="" disabled>Select a reason</option><option value="unavailable">Listing is no longer available</option><option value="inaccurate">Information seems inaccurate</option><option value="suspected_scam">Suspected scam or unauthorised advertiser</option><option value="misleading_photos">Photos appear misleading</option><option value="other">Other concern</option></select></label><label>Additional details<textarea name="details" rows="3" maxLength="2000" placeholder="Share anything that could help us review"/></label><button className="contact-primary" type="submit">Send report</button></form></div>}
  </main>;
}

import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./sessionContext";
import api from "../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me").then(({ data }) => {
      setUser(data.user);
    }).catch((error) => {
      if (error.response?.status === 401) setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user?.role !== "seeker") return;
    let savedIds = [];
    try { savedIds = JSON.parse(localStorage.getItem("nairohunt-saved") || "[]"); } catch { savedIds = []; }
    if (!savedIds.length) return;
    let active = true;
    (async () => {
      const settled = await Promise.allSettled(savedIds.map((id) => api.put(`/properties/saved/${id}`)));
      const successfullySynced = new Set(settled.flatMap((result, index) => result.status === "fulfilled" ? [String(savedIds[index])] : []));
      const remaining = savedIds.filter((id) => !successfullySynced.has(String(id)));
      if (active) {
        localStorage.setItem("nairohunt-saved", JSON.stringify(remaining));
        if (successfullySynced.size) window.dispatchEvent(new Event("nairohunt:saved"));
      }
    })();
    return () => { active = false; };
  }, [user]);

  const value = useMemo(() => ({
    user,
    loading,
    login(nextUser) {
      setUser(nextUser);
    },
    async logout() {
      try { await api.post("/auth/logout"); } catch { /* The current view still ends the local session. */ }
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


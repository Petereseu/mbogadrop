import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMamaMbogas } from "../services/mamaMbogaService";
import "../styles/mamaMbogas.css";

export default function MamaMbogas() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const [mamaMbogas, setMamaMbogas] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMamaMbogas = async () => {
    try {
      const data = await getMamaMbogas(user.location);
      setMamaMbogas(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void (async () => {
      await loadMamaMbogas();
    })();
  }, []);

  const openShop = (mama) => {
    navigate(`/shop/${mama.id}`);
  };

  if (loading) {
    return (
      <div className="mama-container">
        <div className="empty-card">
          <h2>Loading Mama Mbogas...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="mama-container">

      {/* HEADER */}

      <div className="mama-header">

        <h1>🥬 Mama Mbogas Near You</h1>

        <p>
          Browse trusted vegetable vendors within your location and
          shop directly from them.
        </p>

        <div className="location-badge">
          📍 {user.location}
        </div>

      </div>

      {/* EMPTY */}

      {mamaMbogas.length === 0 ? (

        <div className="empty-card">

          <h2>No Mama Mbogas Found</h2>

          <p>
            There are currently no registered Mama Mbogas in your
            area.
          </p>

        </div>

      ) : (

        <div className="mama-grid">

          {mamaMbogas.map((mama) => (

            <div
              key={mama.id}
              className="mama-card"
            >

              <div className="mama-avatar">
                🥬
              </div>

              <div className="mama-body">

                <h2>{mama.full_name}</h2>

                <div className="info-row">
                  📍
                  <span>{mama.location}</span>
                </div>

                <div className="info-row">
                  📞
                  <span>{mama.phone}</span>
                </div>

                <div className="status-online">
                  🟢 Available Today
                </div>

                <div className="mama-actions">

                  <button
                    className="view-products-btn"
                    onClick={() => openShop(mama)}
                  >
                    🛒 Visit Shop
                  </button>

                  <a
                    href={`tel:${mama.phone}`}
                    className="call-btn"
                  >
                    📞 Call
                  </a>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}
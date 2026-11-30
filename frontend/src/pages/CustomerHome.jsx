import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaSearch,
  FaStore,
  FaUsers,
} from "react-icons/fa";

import { getMamaMbogas } from "../services/mamaMbogaService";

import "../styles/customerHome.css";

export default function CustomerHome() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const [mamaMbogas, setMamaMbogas] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadMamaMbogas = async () => {
    try {
      setLoading(true);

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

  const filteredMamas = useMemo(() => {
    return mamaMbogas.filter((mama) =>
      mama.full_name
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search, mamaMbogas]);

  const currentHour = new Date().getHours();

  let greeting = "Good Evening";

  if (currentHour < 12) {
    greeting = "Good Morning";
  } else if (currentHour < 17) {
    greeting = "Good Afternoon";
  }

  return (
    <div className="customer-home">

      {/* HERO */}

      <section className="customer-hero">

        <div className="hero-left">

          <span className="hero-tag">
            🥬 Fresh • Local • Trusted
          </span>

          <h1>
            {greeting},{" "}
            {user?.full_name?.split(" ")[0]} 👋
          </h1>

          <p>
            Discover trusted Mama Mbogas near
            <strong> {user.location}</strong> and shop
            fresh vegetables directly from your neighbourhood.
          </p>

          <div className="customer-search">

            <FaSearch />

            <input
              type="text"
              placeholder="Search Mama Mboga..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

        </div>

        <div className="hero-right">

          <div className="hero-card">

            <FaMapMarkerAlt className="hero-icon" />

            <span>Your Location</span>

            <strong>{user.location}</strong>

          </div>

        </div>

      </section>

      {/* STATISTICS */}

      <section className="customer-stats">

        <div className="stat-card">

          <FaStore className="stat-icon" />

          <div>

            <h2>{mamaMbogas.length}</h2>

            <span>Nearby Sellers</span>

          </div>

        </div>

        <div className="stat-card">

          <FaUsers className="stat-icon" />

          <div>

            <h2>{filteredMamas.length}</h2>

            <span>Search Results</span>

          </div>

        </div>

      </section>

      <section className="shops-section">

        <div className="section-header">

          <h2>Nearby Mama Mbogas</h2>

          <p>
            Choose your preferred Mama Mboga and
            browse their available products.
          </p>

        </div>
                {loading ? (

          <div className="loading-container">

            <div className="loading-spinner"></div>

            <p>Loading nearby Mama Mbogas...</p>

          </div>

        ) : filteredMamas.length === 0 ? (

          <div className="empty-state">

            <h3>No Mama Mboga Found</h3>

            <p>
              We couldn't find any Mama Mboga matching your search
              in {user.location}.
            </p>

          </div>

        ) : (

          <div className="shops-grid">

            {filteredMamas.map((mama) => {

              const initials = mama.full_name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

              return (

                <div
                  key={mama.id}
                  className="shop-card"
                >

                  <div className="shop-cover">

                    <div className="shop-avatar">

                      {initials}

                    </div>

                  </div>

                  <div className="shop-body">

                    <div className="shop-title">

                      <h3>{mama.full_name}</h3>

                      <span className="online-badge">

                        🟢 Online

                      </span>

                    </div>

                    <div className="shop-rating">

                      ⭐⭐⭐⭐⭐

                      <span>4.9</span>

                    </div>

                    <div className="shop-location">

                      <FaMapMarkerAlt />

                      <span>{mama.location}</span>

                    </div>

                    <div className="shop-details">

                      <div>

                        <strong>
                          {mama.products_count ?? 0}
                        </strong>

                        <span>Products</span>

                      </div>

                      <div>

                        <strong>Fast</strong>

                        <span>Pickup</span>

                      </div>

                      <div>

                        <strong>Fresh</strong>

                        <span>Daily</span>

                      </div>

                    </div>

                    <button
                      className="visit-shop-btn"
                      onClick={() =>
                        navigate(`/shop/${mama.id}`)
                      }
                    >
                      Visit Shop →
                    </button>

                  </div>

                </div>

              );

            })}

          </div>

        )}

      </section>
            {/* INFO SECTION */}

      <section className="customer-info">

        <div className="info-card">

          <h2>Why Shop with MbogaDrop?</h2>

          <p>
            Buy directly from trusted Mama Mbogas in your neighbourhood,
            enjoy fresh vegetables every day, and support local businesses.
          </p>

          <div className="info-features">

            <div className="feature">

              <span>🥬</span>

              <div>

                <h4>Fresh Produce</h4>

                <p>Daily stocked vegetables.</p>

              </div>

            </div>

            <div className="feature">

              <span>📍</span>

              <div>

                <h4>Nearby Sellers</h4>

                <p>Only vendors within your locality.</p>

              </div>

            </div>

            <div className="feature">

              <span>⚡</span>

              <div>

                <h4>Fast Pickup</h4>

                <p>Ready as soon as your order is accepted.</p>

              </div>

            </div>

            <div className="feature">

              <span>💚</span>

              <div>

                <h4>Support Local</h4>

                <p>Empowering Mama Mbogas around your community.</p>

              </div>

            </div>

          </div>

        </div>

      </section>

    </div>

  );

}
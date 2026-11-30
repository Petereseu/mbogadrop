import {
  FaStore,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPlus,
  FaCircle
} from "react-icons/fa";
import "../styles/VendorDashboard.css";

export default function DashboardHeader({
  user,
  onAddProduct,
}) {

  const today = new Date().toLocaleDateString(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (

    <section className="dashboard-hero">

      <div className="hero-left">

        <div className="hero-icon">

          <FaStore />

        </div>

        <div className="hero-content">

          <span className="hero-greeting">

            {greeting},

          </span>

          <h1>

            {user?.full_name}

          </h1>

          <p>

            Manage your shop, monitor inventory and
            fulfil customer orders with ease.

          </p>

          <div className="hero-badges">

            <span className="badge">

              <FaCalendarAlt />

              {today}

            </span>

            <span className="badge">

              <FaMapMarkerAlt />

              {user?.location}

            </span>

            <span className="badge online">

              <FaCircle />

              Shop Active

            </span>

          </div>

        </div>

      </div>

      <div className="hero-right">

        <button
          className="hero-add-btn"
          onClick={onAddProduct}
        >

          <FaPlus />

          Add Product

        </button>

      </div>

    </section>

  );

}
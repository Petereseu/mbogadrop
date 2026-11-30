import {
  FaBoxOpen,
  FaExclamationTriangle,
  FaWarehouse,
  FaShoppingBasket,
} from "react-icons/fa";
import "../styles/VendorDashboard.css";

export default function StatsCards({
  totalProducts,
  totalStock,
  lowStock,
  totalValue,
}) {
  const cards = [
    {
      title: "Products",
      value: totalProducts,
      subtitle: "Registered Products",
      icon: <FaBoxOpen />,
      color: "blue",
    },
    {
      title: "Total Stock",
      value: totalStock,
      subtitle: "Items Available",
      icon: <FaWarehouse />,
      color: "green",
    },
    {
      title: "Low Stock",
      value: lowStock,
      subtitle: "Needs Restocking",
      icon: <FaExclamationTriangle />,
      color: "orange",
    },
    {
      title: "Inventory Value",
      value: `KSh ${Number(totalValue).toLocaleString()}`,
      subtitle: "Estimated Stock Value",
      icon: <FaShoppingBasket />,
      color: "purple",
    },
  ];

  return (
    <section className="stats-grid">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`stats-card ${card.color}`}
        >
          <div className="stats-icon">
            {card.icon}
          </div>

          <div className="stats-content">

            <span className="stats-title">
              {card.title}
            </span>

            <h2 className="stats-value">
              {card.value}
            </h2>

            <small className="stats-subtitle">
              {card.subtitle}
            </small>

          </div>

        </div>
      ))}
    </section>
  );
}
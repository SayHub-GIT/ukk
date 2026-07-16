import { ArrowLeft, ShoppingBag, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getMyRestaurantOrders } from "../services/restaurantService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const statusClasses = {
  ordered: "pending",
  paid: "paid",
  cancelled: "failed",
};

export default function MyRestaurantOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getMyRestaurantOrders();
        setOrders(result.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your restaurant orders.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Restaurant</p>
            <h1>My Orders</h1>
          </div>
        </div>
      </div>

      <StatusMessage tone={error ? "error" : "info"}>{error || (loading ? "Loading orders..." : "")}</StatusMessage>

      {loading ? (
        <div className="room-grid">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="room-card room-card-skeleton" key={index}>
              <div className="image-skeleton" />
              <div className="room-card-body">
                <div className="skeleton-stack">
                  <span className="skeleton-line short" />
                  <span className="skeleton-line title" />
                  <span className="skeleton-line medium" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!loading && !error && !orders.length ? (
        <div className="empty-state">
          <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
          <p>No restaurant orders yet. Browse our menu to place an order.</p>
          <Link className="primary-button" to="/restaurant" style={{ marginTop: 16 }}>
            View Menu
          </Link>
        </div>
      ) : null}

      {!loading && !error && orders.length ? (
        <div className="room-grid">
          {orders.map((order) => (
            <article className="room-card" key={order.id}>
              <div className="room-card-body">
                <div className="room-card-topline">
                  <span className={`badge ${statusClasses[order.order_status] || "default"}`}>
                    {order.order_status || "ordered"}
                  </span>
                  <span className="room-card-price">{formatCurrency(order.total_price)}</span>
                </div>
                <div className="room-card-content">
                  <h3>Order #{order.order_code}</h3>
                  <p className="room-card-description">
                    {formatDate(order.created_at)}
                  </p>
                  <div className="room-card-meta">
                    <span>Total: {formatCurrency(order.total_price)}</span>
                  </div>
                </div>
                <Link className="room-link" to={`/my-restaurant-orders/${order.id}`}>
                  View details
                  <ChevronRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
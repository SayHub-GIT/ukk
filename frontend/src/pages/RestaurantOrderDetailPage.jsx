import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getRestaurantOrderDetail } from "../services/restaurantService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";
import { getImageUrl, withImageFallback } from "../utils/imageUrl";

const statusClasses = {
  ordered: "pending",
  paid: "paid",
  cancelled: "failed",
};

export default function RestaurantOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getRestaurantOrderDetail(id);
        setOrder(result.data || null);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load order details.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  const imageUrl = (path) => getImageUrl(path, "");

  if (loading) {
    return (
      <section className="dashboard-page">
        <div className="empty-state">Loading order details...</div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <StatusMessage tone="error">{error || "Order not found."}</StatusMessage>
          <button className="ghost-button" type="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Restaurant Order</p>
            <h1>Order #{order.order_code}</h1>
          </div>
        </div>
      </div>

      <div className="booking-layout">
        <div className="auth-panel booking-summary">
          <div className="booking-summary-body">
            <p className="eyebrow">Order Information</p>
            <h2>Order Details</h2>
            <div className="booking-detail-list">
              <div>
                <span>Order Code</span>
                <strong>{order.order_code}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span className={`badge ${statusClasses[order.order_status] || "default"}`}>
                    {order.order_status || "ordered"}
                  </span>
                </strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatCurrency(order.total_price)}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-panel booking-form">
          <h2>Order Items</h2>
          <p className="room-detail-intro">Items in this order:</p>
          
          {order.items && order.items.length > 0 ? (
            <div className="booking-detail-list">
              {order.items.map((item) => (
                <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                  {item.image && (
                    <img
                      src={imageUrl(item.image)}
                      alt={item.menu_name}
                      style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }}
                      onError={(e) => withImageFallback(e, "")}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: "block" }}>{item.menu_name}</strong>
                    <small style={{ color: "var(--muted)" }}>
                      {formatCurrency(item.price)} × {item.quantity}
                    </small>
                  </div>
                  <strong style={{ color: "var(--gold-dark)" }}>{formatCurrency(item.subtotal)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ minHeight: 120 }}>
              <p>No items found.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
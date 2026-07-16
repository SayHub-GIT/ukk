import { ArrowLeft, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getAllRestaurantOrders } from "../services/restaurantService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const statusClasses = {
  ordered: "pending",
  paid: "paid",
  cancelled: "failed",
};

export default function AdminRestaurantOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await getAllRestaurantOrders();
      setOrders(res.data || []);
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Failed to load restaurant orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredOrders = orders.filter((o) => {
    const q = search.toLowerCase();
    return (
      !q ||
      [o.order_code, o.full_name, o.email]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  });

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Restaurant Orders</h1>
          </div>
        </div>
        <button className="ghost-button" type="button" onClick={loadData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="table-toolbar">
        <label className="search-input">
          <Search size={16} />
          <input
            type="text"
            value={search}
            placeholder="Cari order, customer..."
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <div className="skeleton-list">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="skeleton-row" key={i} />
          ))}
        </div>
      ) : (
        <div className="table-card desktop-table">
          <table className="admin-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Order Code</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order, index) => (
                <tr key={order.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{order.order_code}</strong>
                  </td>
                  <td>
                    {order.full_name || "-"}
                    <small>{order.email || "-"}</small>
                  </td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>{formatCurrency(order.total_price)}</td>
                  <td>
                    <span className={`badge ${statusClasses[order.order_status] || "default"}`}>
                      {order.order_status || "ordered"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="ghost-button small"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                    Tidak ada order ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div className="success-modal" onClick={() => setSelectedOrder(null)}>
          <div
            className="success-card booking-detail-card"
            onClick={(e) => e.stopPropagation()}
            style={{ textAlign: "left" }}
          >
            <div className="content-card-heading">
              <div>
                <p className="eyebrow">Order Detail</p>
                <h2>{selectedOrder.order_code}</h2>
              </div>
              <button className="ghost-button small" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
            <div className="booking-detail-list">
              <div>
                <span>Customer</span>
                <strong>{selectedOrder.full_name || "-"}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedOrder.email || "-"}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{formatDate(selectedOrder.created_at)}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatCurrency(selectedOrder.total_price)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span className={`badge ${statusClasses[selectedOrder.order_status] || "default"}`}>
                    {selectedOrder.order_status || "ordered"}
                  </span>
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
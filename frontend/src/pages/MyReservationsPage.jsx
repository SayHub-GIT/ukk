import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getMyBookings } from "../services/bookingService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const bookingStatusClasses = {
  pending: "pending",
  confirmed: "paid",
  checked_in: "paid",
  checked_out: "paid",
  cancelled: "failed",
};

const paymentStatusClasses = {
  pending: "pending",
  paid: "paid",
  failed: "failed",
};

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getMyBookings();
        setReservations(result.data || []);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load your reservations.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Reservations</p>
          <h1>Your stay history</h1>
        </div>
        <Link className="ghost-button" to="/payments">
          Payment history
        </Link>
      </div>

      <StatusMessage tone={error ? "error" : "info"}>{error || (loading ? "Loading reservations..." : "")}</StatusMessage>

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

      {!loading && !error && !reservations.length ? (
        <div className="empty-state">No reservations yet. Your future stays will appear here.</div>
      ) : null}

      {!loading && !error && reservations.length ? (
        <div className="room-grid">
          {reservations.map((reservation) => (
            <article className="room-card" key={reservation.id}>
              <div className="room-card-body">
                <div className="room-card-topline">
                  <span className={`badge ${bookingStatusClasses[reservation.booking_status] || "default"}`}>
                    {reservation.booking_status || "Pending"}
                  </span>
                  <span className="room-card-price">{formatCurrency(reservation.total_price)}</span>
                </div>
                <div className="room-card-content">
                  <h3>{reservation.room_type || `Room ${reservation.room_id}`}</h3>
                  <p className="room-card-description">Booking code: {reservation.booking_code}</p>
                  <div className="room-card-meta">
                    <span>Check in: {formatDate(reservation.check_in)}</span>
                    <span>Check out: {formatDate(reservation.check_out)}</span>
                  </div>
                  <div className="room-card-meta">
                    <span>Guests: {Number(reservation.adult_guest || 0) + Number(reservation.child_guest || 0)}</span>
                  </div>
                  <div className="room-card-meta" style={{ marginTop: 4 }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                      Payment: <span className={`badge ${paymentStatusClasses[normalizePayment(reservation.payment_status)] || "default"}`}>
                        {normalizePayment(reservation.payment_status)}
                      </span>
                    </span>
                  </div>
                </div>
                <Link className="room-link" to={`/reservations/${reservation.id}`}>
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}

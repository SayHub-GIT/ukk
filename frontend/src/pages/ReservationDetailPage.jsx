import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getMyBookings } from "../services/bookingService";
import { createPayment } from "../services/paymentService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const statusClasses = {
  pending: "pending",
  confirmed: "paid",
  checked_out: "paid",
  cancelled: "cancelled",
  failed: "failed",
};

export default function ReservationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getMyBookings();
        const found = (result.data || []).find((item) => String(item.id) === String(id));
        setReservation(found || null);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load this reservation.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [id]);

  const paymentStatus = useMemo(() => reservation?.payment_status || "pending", [reservation]);

  const handleContinuePayment = async () => {
    if (!reservation) return;
    setSubmitting(true);
    setMessage("");
    setTone("info");

    try {
      const result = await createPayment({ booking_id: Number(reservation.id), payment_method: "midtrans_snap" });
      setTone("success");
      setMessage(result.message || "Payment started.");
      if (result.data?.snap_token && window?.snap?.pay) {
        window.snap.pay(result.data.snap_token);
      } else if (result.data?.redirect_url) {
        window.location.assign(result.data.redirect_url);
      }
    } catch (requestError) {
      setTone("error");
      setMessage(requestError.response?.data?.message || "Unable to continue payment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <section className="dashboard-page"><div className="empty-state">Loading reservation...</div></section>;
  }

  if (error || !reservation) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <StatusMessage tone="error">{error || "Reservation not found."}</StatusMessage>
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
        <div>
          <p className="eyebrow">Reservation</p>
          <h1>{reservation.booking_code}</h1>
        </div>
        <button className="ghost-button" type="button" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="booking-layout">
        <div className="auth-panel booking-summary">
          <div className="booking-summary-body">
            <p className="eyebrow">Stay details</p>
            <h2>{reservation.room_type || `Room ${reservation.room_id}`}</h2>
            <p>{reservation.notes || "Your reservation details are ready."}</p>
            <div className="booking-detail-list">
              <div><span>Check in</span><strong>{formatDate(reservation.check_in)}</strong></div>
              <div><span>Check out</span><strong>{formatDate(reservation.check_out)}</strong></div>
              <div><span>Guests</span><strong>{Number(reservation.adult_guest || 0) + Number(reservation.child_guest || 0)}</strong></div>
              <div><span>Total</span><strong>{formatCurrency(reservation.total_price)}</strong></div>
              <div><span>Booking status</span><strong>{reservation.booking_status}</strong></div>
              <div><span>Payment status</span><strong>{paymentStatus}</strong></div>
            </div>
          </div>
        </div>

        <div className="auth-panel booking-form">
          <h2>Payment</h2>
          <p className="room-detail-intro">Your current reservation status and available payment action appear below.</p>
          <div className="booking-price-row">
            <span>Payment status</span>
            <strong className={`badge ${statusClasses[paymentStatus] || "default"}`}>{paymentStatus}</strong>
          </div>
          {paymentStatus === "pending" ? (
            <button className="primary-button full" disabled={submitting} onClick={handleContinuePayment} type="button">
              {submitting ? "Preparing payment..." : "Continue Payment"}
            </button>
          ) : (
            <Link className="primary-button full" to="/payments">
              View payment history
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

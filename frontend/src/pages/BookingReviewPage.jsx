import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { createPayment } from "../services/paymentService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";

export default function BookingReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;
  const room = location.state?.room;
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");

  const nights = useMemo(() => {
    if (!booking?.check_in || !booking?.check_out) return 1;
    const diff = Math.max(1, Math.round((new Date(booking.check_out) - new Date(booking.check_in)) / (1000 * 60 * 60 * 24)));
    return diff;
  }, [booking]);

  const rate = Number(room?.price_override ?? room?.base_price ?? 0);
  const subtotal = rate * nights;
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;

  const handleConfirm = async () => {
    setSubmitting(true);
    setMessage("");
    setTone("info");

    try {
      const result = await createPayment({
        booking_id: booking.id,
        payment_method: "midtrans_snap",
      });

      setTone("success");
      setMessage(result.message || "Payment checkout is ready.");

      if (result.data?.redirect_url) {
        window.location.assign(result.data.redirect_url);
        return;
      }

      navigate("/payments", {
        replace: true,
        state: {
          payment: result.data,
          booking,
          room,
        },
      });
    } catch (requestError) {
      setTone("error");
      setMessage(requestError.response?.data?.message || "We could not prepare your payment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!booking || !room) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <p>Your booking summary is unavailable.</p>
          <Link className="ghost-button" to="/rooms">
            Browse rooms
          </Link>
        </div>
      </section>
    );
  }

  const totalGuests = Number(booking.adult_guest || 0) + Number(booking.child_guest || 0);

  return (
    <section className="dashboard-page booking-review-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Review</p>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 3.2rem)" }}>Confirm your reservation</h1>
          <p className="muted" style={{ marginTop: 10, fontSize: "1.02rem", maxWidth: 520 }}>
            Please review your stay details before proceeding to payment.
          </p>
        </div>
        <Link className="ghost-button" to={`/booking/${room.id}`}>
          Edit booking
        </Link>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="booking-layout">
        {/* Left column — stay summary */}
        <div className="auth-panel booking-summary" style={{ padding: "clamp(20px, 3vw, 36px)" }}>
          <div className="booking-summary-body">
            <p className="eyebrow" style={{ marginBottom: 4 }}>Your stay</p>
            <h2 style={{ fontSize: "1.6rem", marginBottom: 6 }}>{room.room_type_name || `Room ${room.room_number}`}</h2>
            <p style={{ color: "var(--muted)", marginBottom: 18, fontSize: "0.95rem" }}>
              Room {room.room_number} &middot; Floor {room.floor}
            </p>
            <div className="booking-detail-list">
              <div style={{ padding: "12px 0" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: 800 }}>Check in</span>
                <strong style={{ fontSize: "1rem" }}>{formatDate(booking.check_in)}</strong>
              </div>
              <div style={{ padding: "12px 0" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: 800 }}>Check out</span>
                <strong style={{ fontSize: "1rem" }}>{formatDate(booking.check_out)}</strong>
              </div>
              <div style={{ padding: "12px 0" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: 800 }}>Stay length</span>
                <strong style={{ fontSize: "1rem" }}>{nights} night{nights > 1 ? "s" : ""}</strong>
              </div>
              <div style={{ padding: "12px 0" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: 800 }}>Guests</span>
                <strong style={{ fontSize: "1rem" }}>
                  {totalGuests} guest{totalGuests > 1 ? "s" : ""}
                  <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: "0.85rem" }}>
                    {" "}({booking.adult_guest || 0} adult{booking.adult_guest > 1 ? "s" : ""}
                    {Number(booking.child_guest) > 0 ? `, ${booking.child_guest} child` : ""})
                  </span>
                </strong>
              </div>
              {booking.special_request && (
                <div style={{ padding: "12px 0" }}>
                  <span style={{ fontSize: "0.9rem", fontWeight: 800 }}>Request</span>
                  <strong style={{ fontSize: "0.9rem", fontWeight: 400, color: "var(--muted)" }}>
                    {booking.special_request}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column — pricing & checkout */}
        <div className="auth-panel booking-form" style={{ padding: "clamp(20px, 3vw, 36px)", alignContent: "start" }}>
          <p className="eyebrow" style={{ marginBottom: 16 }}>Payment summary</p>

          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0" }}>
              <span style={{ color: "var(--muted)", fontSize: "0.95rem" }}>Room rate</span>
              <strong style={{ fontSize: "0.95rem" }}>{formatCurrency(rate)} × {nights} night{nights > 1 ? "s" : ""}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <span style={{ color: "var(--muted)", fontSize: "0.95rem" }}>Subtotal</span>
              <strong style={{ fontSize: "0.95rem" }}>{formatCurrency(subtotal)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <span style={{ color: "var(--muted)", fontSize: "0.95rem" }}>Tax (11%)</span>
              <strong style={{ fontSize: "0.95rem" }}>{formatCurrency(tax)}</strong>
            </div>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 0 8px",
              borderTop: "2px solid var(--ink)",
              marginTop: 4,
            }}>
              <span style={{ fontWeight: 900, fontSize: "1.05rem" }}>Total</span>
              <strong style={{ fontSize: "1.4rem", color: "var(--gold-dark)" }}>{formatCurrency(total)}</strong>
            </div>
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 14px",
            border: "1px solid var(--line)",
            borderRadius: 12,
            background: "var(--surface-soft)",
            marginBottom: 20,
          }}>
            <span style={{ color: "var(--muted)", fontSize: "0.9rem", fontWeight: 800 }}>Payment method</span>
            <strong style={{ fontSize: "0.9rem" }}>Midtrans</strong>
          </div>

          <button className="primary-button full" disabled={submitting} onClick={handleConfirm} type="button" style={{ minHeight: 52, fontSize: "1.05rem" }}>
            {submitting ? "Preparing payment..." : "Confirm & Pay"}
          </button>

          <p style={{ color: "var(--muted)", fontSize: "0.82rem", textAlign: "center", marginTop: 12 }}>
            You will be redirected to Midtrans secure payment page.
          </p>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { createBooking } from "../services/bookingService";
import { getRoom } from "../services/roomService";
import { formatCurrency } from "../utils/formatCurrency";
import { FALLBACK_HOTEL_IMAGE, getImageUrl, withImageFallback } from "../utils/imageUrl";

const today = () => new Date().toISOString().split("T")[0];

const nextDay = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split("T")[0];
};

export default function BookingPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [form, setForm] = useState({
    check_in: today(),
    check_out: nextDay(),
    adult_guest: 2,
    child_guest: 0,
    special_request: "",
  });

  useEffect(() => {
    const loadRoom = async () => {
      try {
        const result = await getRoom(roomId);
        setRoom(result.data || null);
      } catch (requestError) {
        setTone("error");
        setMessage(requestError.response?.data?.message || "Unable to load room details.");
      } finally {
        setLoading(false);
      }
    };

    void loadRoom();
  }, [roomId]);

  const price = useMemo(() => room?.price_override ?? room?.base_price ?? 0, [room]);
  const nights = useMemo(() => {
    if (!form.check_in || !form.check_out) return 1;

    const difference = Math.max(1, Math.round((new Date(form.check_out) - new Date(form.check_in)) / (1000 * 60 * 60 * 24)));

    return difference;
  }, [form.check_in, form.check_out]);
  const totalPrice = useMemo(() => price * nights, [nights, price]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setTone("info");
    setSubmitting(true);

    // Check if online before submitting
    if (!navigator.onLine) {
      setTone("error");
      setMessage("Fitur Booking membutuhkan koneksi internet.");
      setSubmitting(false);
      return;
    }

    if (!form.check_in || !form.check_out) {
      setTone("error");
      setMessage("Please choose both check-in and check-out dates.");
      setSubmitting(false);
      return;
    }

    if (new Date(form.check_out) <= new Date(form.check_in)) {
      setTone("error");
      setMessage("Check-out must be after check-in.");
      setSubmitting(false);
      return;
    }

    try {
      const result = await createBooking({
        room_id: Number(roomId),
        check_in: form.check_in,
        check_out: form.check_out,
        adult_guest: Number(form.adult_guest),
        child_guest: Number(form.child_guest),
        special_request: form.special_request,
      });

      const bookingPayload = {
        id: result.data?.id,
        booking_code: result.data?.booking_code,
        check_in: form.check_in,
        check_out: form.check_out,
        adult_guest: Number(form.adult_guest),
        child_guest: Number(form.child_guest),
        special_request: form.special_request,
      };

      setTone("success");
      setMessage(result.message || "Booking created successfully.");

      // Show brief success dialog then redirect to payment flow
      setShowSuccess({ visible: true, bookingId: result.data?.id, booking: bookingPayload });
      setTimeout(() => {
        navigate(result.data?.payment_id ? `/payments/${result.data.payment_id}` : "/payments", {
          replace: true,
          state: { bookingId: result.data?.id, booking: bookingPayload, room },
        });
      }, 1400);
    } catch (requestError) {
      setTone("error");
      setMessage(requestError.response?.data?.message || "Booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  };

  const [showSuccess, setShowSuccess] = useState({ visible: false, bookingId: null });

  if (loading) {
    return (
      <section className="dashboard-page booking-page">
        <div className="empty-state">Loading reservation details...</div>
      </section>
    );
  }

  if (!room) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <p>We could not find the room you are trying to reserve.</p>
          <Link className="ghost-button" to="/rooms">
            Browse rooms
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-page booking-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Booking</p>
          <h1>Complete your stay request</h1>
        </div>
        <Link className="ghost-button" to={`/rooms/${room.id}`}>
          Review room
        </Link>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="booking-layout">
        <div className="auth-panel booking-summary">
          <img
            alt={room.room_type_name || `Room ${room.room_number}`}
            onError={(event) => withImageFallback(event, FALLBACK_HOTEL_IMAGE)}
            src={getImageUrl(room.image, FALLBACK_HOTEL_IMAGE)}
          />
          <div className="booking-summary-body">
            <p className="eyebrow">Selected room</p>
            <h2>{room.room_type_name || `Room ${room.room_number}`}</h2>
            <p>Room {room.room_number}</p>
            <div className="booking-price-row">
              <span className="room-detail-label">Estimated rate</span>
              <strong>{formatCurrency(price)} / night</strong>
            </div>
            <div className="booking-price-row">
              <span className="room-detail-label">Stay length</span>
              <strong>{nights} night{nights > 1 ? "s" : ""}</strong>
            </div>
            <div className="booking-price-row total-row">
              <span className="room-detail-label">Estimated total</span>
              <strong>{formatCurrency(totalPrice)}</strong>
            </div>
          </div>
        </div>

        <form className="auth-panel booking-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              <span>Check in</span>
              <input
                min={today()}
                onChange={(event) => setForm((current) => ({ ...current, check_in: event.target.value }))}
                required
                type="date"
                value={form.check_in}
              />
            </label>
            <label>
              <span>Check out</span>
              <input
                min={form.check_in || today()}
                onChange={(event) => setForm((current) => ({ ...current, check_out: event.target.value }))}
                required
                type="date"
                value={form.check_out}
              />
            </label>
            <label>
              <span>Adult guest</span>
              <input
                disabled
                type="number"
                value={form.adult_guest}
                style={{ opacity: 0.7, cursor: "not-allowed" }}
              />
              <small style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Max {room?.capacity || 6} guests per room</small>
            </label>
            <label>
              <span>Child guest</span>
              <input
                disabled
                type="number"
                value={form.child_guest}
                style={{ opacity: 0.7, cursor: "not-allowed" }}
              />
            </label>
          </div>

          <label>
            <span>Special request</span>
            <textarea
              maxLength="300"
              onChange={(event) => setForm((current) => ({ ...current, special_request: event.target.value }))}
              placeholder="Late check-in, anniversary, dietary preferences..."
              rows="4"
              value={form.special_request}
            />
          </label>

          <button className="primary-button full" disabled={submitting} type="submit">
            {submitting ? "Submitting booking..." : "Confirm booking"}
          </button>
        </form>
      </div>
      {showSuccess.visible ? (
        <div className="success-modal">
          <div className="success-card">
            <h2>Booking confirmed</h2>
            <p>Your booking is created. Redirecting to payment...</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

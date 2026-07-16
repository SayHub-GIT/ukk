import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";

export default function BookingCard({ room }) {
  const price = room.price_override ?? room.base_price ?? 0;

  return (
    <aside className="auth-panel room-detail-panel booking-cta-panel">
      <p className="eyebrow">Reserve</p>
      <h2>Ready to book this room?</h2>
      <p className="room-detail-intro">Secure your stay with a few personal details and continue to checkout with our payment flow.</p>

      <div className="room-detail-price-box">
        <span>From</span>
        <strong>{formatCurrency(price)}</strong>
        <small>per night</small>
      </div>

      <Link className="primary-button full" to={`/booking/${room.id}`}>
        Reserve this room
      </Link>
    </aside>
  );
}

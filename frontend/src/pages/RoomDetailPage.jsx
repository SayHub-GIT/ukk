import { ArrowLeft, CalendarDays, CheckCircle2, Sparkles, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import RoomStatusBadge from "../components/room/RoomStatusBadge";
import BookingCard from "../components/booking/BookingCard";
import { getRoom } from "../services/roomService";
import { formatCurrency } from "../utils/formatCurrency";
import { FALLBACK_HOTEL_IMAGE, getImageUrl, withImageFallback } from "../utils/imageUrl";

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRoom = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getRoom(id);
        setRoom(result.data || null);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load room details.");
      } finally {
        setLoading(false);
      }
    };

    void loadRoom();
  }, [id]);

  if (loading) {
    return (
      <section className="dashboard-page room-detail-page">
        <div className="room-detail-skeleton" />
      </section>
    );
  }

  if (error || !room) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <StatusMessage tone="error">{error || "This room is not available."}</StatusMessage>
          <button className="ghost-button" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>
      </section>
    );
  }

  const price = room.price_override ?? room.base_price;
  const imageSrc = getImageUrl(room.image, FALLBACK_HOTEL_IMAGE);
  const facilities = [
    { icon: <Sparkles size={16} />, label: "Signature bath amenities" },
    { icon: <Users size={16} />, label: `Spacious comfort for ${room.capacity || 2} guests` },
    { icon: <CheckCircle2 size={16} />, label: "Concierge-ready service and flexible arrivals" },
  ];
  const bedType = room.bed_type || "Premium bed configuration";
  const availability = (room.room_status || "available").toLowerCase();

  return (
    <section className="dashboard-page room-detail-page">
      <button className="ghost-button room-detail-back" onClick={() => navigate(-1)} type="button">
        <ArrowLeft size={16} />
        Back to rooms
      </button>

      <div className="room-detail-hero">
        <img
          alt={room.room_type_name || `Room ${room.room_number}`}
          onError={(event) => withImageFallback(event, FALLBACK_HOTEL_IMAGE)}
          src={imageSrc}
        />
        <div className="room-detail-hero-copy">
          <p className="eyebrow">Room detail</p>
          <h1>{room.room_type_name || `Room ${room.room_number}`}</h1>
          <p className="room-detail-intro">{room.notes || "A calm sanctuary designed for restorative stays."}</p>
          <div className="room-detail-meta">
            <RoomStatusBadge status={room.room_status} />
            <span className="room-detail-price">{formatCurrency(price)} / night</span>
          </div>
        </div>
      </div>

      <div className="room-detail-grid">
        <div className="auth-panel room-detail-panel">
          <div className="room-detail-stat-row">
            <div>
              <span className="room-detail-label">Room Number</span>
              <strong>{room.room_number}</strong>
            </div>
            <div>
              <span className="room-detail-label">Capacity</span>
              <strong>{room.capacity || 2} guests</strong>
            </div>
            <div>
              <span className="room-detail-label">Floor</span>
              <strong>{room.floor || "—"}</strong>
            </div>
          </div>

          <div className="room-detail-section">
            <h2>Stay experience</h2>
            <p>{room.notes || "A calm sanctuary designed for restorative stays and seamless service."}</p>
          </div>

          <div className="room-detail-section">
            <h2>Facilities</h2>
            <ul className="room-detail-list">
              {facilities.map((facility) => (
                <li key={facility.label}>
                  {facility.icon}
                  {facility.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="room-detail-stat-row">
            <div>
              <span className="room-detail-label">Bed type</span>
              <strong>{bedType}</strong>
            </div>
            <div>
              <span className="room-detail-label">Availability</span>
              <strong>{availability}</strong>
            </div>
            <div>
              <span className="room-detail-label">Arrival support</span>
              <strong>
                <CalendarDays size={14} />
                Flexible
              </strong>
            </div>
          </div>
        </div>

        <BookingCard room={room} />
      </div>
    </section>
  );
}

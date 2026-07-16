import { ArrowRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import { FALLBACK_HOTEL_IMAGE, getImageUrl, withImageFallback } from "../../utils/imageUrl";
import RoomStatusBadge from "./RoomStatusBadge";

const fallbackRoomImages = [
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=85",
];

export default function RoomCard({ room, index = 0 }) {
  const price = room.price_override ?? room.base_price;
  const imageSrc = getImageUrl(room.image, fallbackRoomImages[index % fallbackRoomImages.length]);
  const description = room.notes || "A serene retreat with refined interiors, spacious comfort, and thoughtful concierge touches.";

  return (
    <article className="room-card">
      <div className="room-card-media">
        <img
          alt={room.room_type_name || `Room ${room.room_number}`}
          loading="lazy"
          onError={(event) => withImageFallback(event, fallbackRoomImages[index % fallbackRoomImages.length])}
          src={imageSrc}
        />
      </div>
      <div className="room-card-body">
        <div className="room-card-topline">
          <RoomStatusBadge status={room.room_status} />
          <span className="room-card-price">{formatCurrency(price)}</span>
        </div>
        <div className="room-card-content">
          <h3>{room.room_type_name || `Room ${room.room_number}`}</h3>
          <p>Room {room.room_number}</p>
          <p className="room-card-description">{description}</p>
          <div className="room-card-meta">
            <span>
              <Users size={16} />
              {room.capacity || 2} Guests
            </span>
            <span>Floor {room.floor || "—"}</span>
          </div>
        </div>
        <Link className="room-link" to={`/rooms/${room.id}`}>
          View Details
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

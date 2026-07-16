import StatusMessage from "../StatusMessage";
import RoomCard from "./RoomCard";

export default function RoomGrid({ rooms, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="room-grid">
        {Array.from({ length: 6 }).map((_, index) => (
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
    );
  }

  if (error) {
    return (
      <div className="homepage-state">
        <StatusMessage tone="error">{error}</StatusMessage>
        <button className="ghost-button" type="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!rooms?.length) {
    return <div className="empty-state">No rooms are available at the moment.</div>;
  }

  return (
    <div className="room-grid">
      {rooms.map((room, index) => (
        <RoomCard index={index} key={room.id} room={room} />
      ))}
    </div>
  );
}

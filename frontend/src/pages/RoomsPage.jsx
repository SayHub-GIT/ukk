import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RoomGrid from "../components/room/RoomGrid";
import { getRooms } from "../services/roomService";

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRooms = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getRooms();
      setRooms(result.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load rooms right now.");
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRooms();
  }, []);

  return (
    <section className="dashboard-page rooms-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Rooms</p>
          <h1>Reserve your preferred retreat</h1>
        </div>
        <Link className="ghost-button" to="/">
          Back home
        </Link>
      </div>

      <p className="page-intro">
        Browse our curated collection of suites and premium accommodations, each designed for timeless comfort and effortless luxury.
      </p>

      <RoomGrid error={error} loading={loading} onRetry={loadRooms} rooms={rooms} />
    </section>
  );
}

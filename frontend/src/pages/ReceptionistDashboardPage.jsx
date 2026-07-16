import { ArrowLeft, Calendar, Users, DoorOpen, DoorClosed, Bed } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBookings } from "../services/bookingService";
import { getRooms } from "../services/roomService";

export default function ReceptionistDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    arrivalToday: 0,
    checkedIn: 0,
    checkedOutToday: 0,
    availableRoom: 0,
    occupiedRoom: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsRes, roomsRes] = await Promise.all([
        getAllBookings(),
        getRooms(),
      ]);

      const bookings = bookingsRes.data || [];
      const rooms = roomsRes.data || [];

      const today = new Date().toISOString().slice(0, 10);

      const arrivalToday = bookings.filter(
        (b) => b.booking_status === "confirmed" && b.check_in?.slice(0, 10) === today
      ).length;

      const checkedIn = bookings.filter(
        (b) => b.booking_status === "checked_in"
      ).length;

      const checkedOutToday = bookings.filter(
        (b) => b.booking_status === "checked_out" && b.check_out?.slice(0, 10) === today
      ).length;

      const availableRoom = rooms.filter(
        (r) => r.room_status === "available"
      ).length;

      const occupiedRoom = rooms.filter(
        (r) => r.room_status === "occupied"
      ).length;

      setStats({
        arrivalToday,
        checkedIn,
        checkedOutToday,
        availableRoom,
        occupiedRoom,
      });
    } catch (err) {
      if (!navigator.onLine) {
        // Set offline mode - show placeholder values
        setStats({
          arrivalToday: 0,
          checkedIn: 0,
          checkedOutToday: 0,
          availableRoom: 0,
          occupiedRoom: 0,
        });
      }
      console.error("Failed to load stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const statCards = [
    {
      label: "Arrival Today",
      value: stats.arrivalToday,
      icon: Calendar,
      color: "var(--gold)",
    },
    {
      label: "Guest Checked In",
      value: stats.checkedIn,
      icon: Users,
      color: "var(--success, #2e7d32)",
    },
    {
      label: "Guest Checked Out Today",
      value: stats.checkedOutToday,
      icon: DoorOpen,
      color: "var(--info, #1976d2)",
    },
    {
      label: "Available Room",
      value: stats.availableRoom,
      icon: Bed,
      color: "var(--success, #2e7d32)",
    },
    {
      label: "Occupied Room",
      value: stats.occupiedRoom,
      icon: DoorClosed,
      color: "var(--warning, #f57c00)",
    },
  ];

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Receptionist Panel</p>
            <h1>Dashboard</h1>
          </div>
        </div>
      </div>

      <div className="summary-grid">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div className="summary-card" key={i}>
                <div className="skeleton-stack">
                  <span className="skeleton-line short" />
                  <span className="skeleton-line" />
                </div>
              </div>
            ))
          : statCards.map((stat) => (
              <div className="summary-card" key={stat.label}>
                <stat.icon size={24} color={stat.color} />
                <p>{stat.label}</p>
                <strong style={{ color: stat.color }}>{stat.value}</strong>
              </div>
            ))}
      </div>
    </section>
  );
}
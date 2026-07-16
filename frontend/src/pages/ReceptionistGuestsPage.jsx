import { ArrowLeft, Check, LogOut, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import { formatDate } from "../utils/formatters";

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function ReceptionistGuestsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllBookings();
      setBookings(res.data || []);
    } catch (err) {
      console.error("Failed to load bookings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCheckIn = async (bookingId) => {
    if (!confirm("Check In tamu ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "checked_in" });
      loadBookings();
    } catch (err) {
      console.error("Check In failed:", err);
    }
  };

  const handleCheckOut = async (bookingId) => {
    if (!confirm("Check Out tamu ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "checked_out" });
      loadBookings();
    } catch (err) {
      console.error("Check Out failed:", err);
    }
  };

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        [b.booking_code, b.full_name, b.email]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesSearch;
    });
  }, [bookings, search]);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Receptionist Panel</p>
            <h1>Guest Lookup</h1>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="filter-bar" style={{ marginBottom: 16 }}>
          <label className="search-input">
            <Search size={16} />
            <input
              type="text"
              value={search}
              placeholder="Cari nama, email, kode booking..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <div className="skeleton-list">
            {Array.from({ length: 4 }).map((_, i) => (
              <div className="skeleton-row" key={i} />
            ))}
          </div>
        ) : (
          <div className="table-card desktop-table">
            <table>
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Booking</th>
                  <th>Room</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.full_name || "-"}</td>
                    <td>
                      <strong>{b.booking_code}</strong>
                    </td>
                    <td>
                      {b.room_type}
                      <small>{b.room_number}</small>
                    </td>
                    <td>
                      <span className={`badge ${b.booking_status === "cancelled" ? "failed" : "paid"}`}>
                        {b.booking_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${normalizePayment(b.payment_status)}`}>
                        {b.payment_status || "pending"}
                      </span>
                    </td>
                    <td>{formatDate(b.check_in)}</td>
                    <td>{formatDate(b.check_out)}</td>
                    <td>
                      <div className="row-actions">
                        {b.booking_status === "confirmed" && normalizePayment(b.payment_status) === "paid" && (
                          <button
                            className="icon-action approve"
                            title="Check In"
                            onClick={() => handleCheckIn(b.id)}
                          >
                            <Check size={16} />
                          </button>
                        )}
                        {b.booking_status === "checked_in" && (
                          <button
                            className="icon-action reject"
                            title="Check Out"
                            onClick={() => handleCheckOut(b.id)}
                          >
                            <LogOut size={16} />
                          </button>
                        )}
                        <button
                          className="ghost-button small"
                          onClick={() => navigate(`/receptionist/guests/${b.id}`)}
                        >
                          View Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                      Tidak ada data tamu ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
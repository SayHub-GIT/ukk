import { ArrowLeft, Check, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import StatusMessage from "../components/StatusMessage";
import { formatDate } from "../utils/formatters";

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function ReceptionistArrivalsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllBookings();
      const today = new Date().toISOString().slice(0, 10);
      // Only show confirmed bookings with check_in today and paid payment
      const arrivals = (res.data || []).filter(
        (b) => b.booking_status === "confirmed" && b.check_in?.slice(0, 10) === today && normalizePayment(b.payment_status) === "paid"
      );
      setBookings(arrivals);
    } catch (err) {
      setTone("error");
      setMessage("Gagal memuat data kedatangan.");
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
      setTone("success");
      setMessage("Tamu berhasil Check In.");
      loadBookings();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal Check In.");
    }
  };

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        [b.booking_code, b.full_name, b.email, b.room_number]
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
            <h1>Today's Arrivals</h1>
          </div>
        </div>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="content-card">
        <div className="filter-bar" style={{ marginBottom: 16 }}>
          <label className="search-input">
            <Search size={16} />
            <input
              type="text"
              value={search}
              placeholder="Cari nama, kode booking, kamar..."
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
                  <th>Booking Code</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Guest Count</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.booking_code}</strong>
                      <small>{b.email}</small>
                    </td>
                    <td>{b.full_name || "-"}</td>
                    <td>
                      {b.room_type}
                      <small>{b.room_number}</small>
                    </td>
                    <td>{formatDate(b.check_in)}</td>
                    <td>{formatDate(b.check_out)}</td>
                    <td>{b.guest_count || 1}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="ghost-button small"
                          onClick={() => navigate(`/receptionist/guests/${b.id}`)}
                        >
                          View
                        </button>
                        <button
                          className="icon-action approve"
                          title="Check In"
                          onClick={() => handleCheckIn(b.id)}
                        >
                          <Check size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                      Tidak ada kedatangan hari ini.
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
import { ArrowLeft, LogOut, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import StatusMessage from "../components/StatusMessage";
import { formatDate } from "../utils/formatters";

export default function ReceptionistCheckOutPage() {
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
      // Only show checked_in bookings
      const checkedIn = (res.data || []).filter(
        (b) => b.booking_status === "checked_in"
      );
      setBookings(checkedIn);
    } catch (err) {
      setTone("error");
      setMessage("Gagal memuat data Check Out.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCheckOut = async (bookingId) => {
    if (!confirm("Check Out tamu ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "checked_out" });
      setTone("success");
      setMessage("Tamu berhasil Check Out.");
      loadBookings();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal Check Out.");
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
            <h1>Check Out</h1>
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
                  <th>Booking</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check In</th>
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
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action reject"
                          title="Check Out"
                          onClick={() => handleCheckOut(b.id)}
                        >
                          <LogOut size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                      Tidak ada tamu yang sedang Check In.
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
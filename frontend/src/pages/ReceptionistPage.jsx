import { LogIn, LogOut, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import StatusMessage from "../components/StatusMessage";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function ReceptionistPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await getAllBookings();
      setBookings(res.data || []);
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal memuat data booking.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckIn = async (bookingId) => {
    if (!confirm("Check In tamu ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "checked_in" });
      setTone("success");
      setMessage("Tamu berhasil Check In.");
      loadData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal Check In.");
    }
  };

  const handleCheckOut = async (bookingId) => {
    if (!confirm("Check Out tamu ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "checked_out" });
      setTone("success");
      setMessage("Tamu berhasil Check Out.");
      loadData();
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
      const matchesStatus = statusFilter === "all" || b.booking_status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const today = new Date().toISOString().slice(0, 10);
  const todayCount = bookings.filter(
    (b) =>
      (b.booking_status === "confirmed" || b.booking_status === "checked_in") &&
      b.check_in?.slice(0, 10) === today
  ).length;

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Receptionist Panel</p>
          <h1>Check In / Check Out</h1>
        </div>
        <button className="ghost-button" type="button" onClick={loadData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="summary-grid">
        <div className="summary-card">
          <p>Arrival Today</p>
          <strong>{todayCount}</strong>
          <span>Expected check in today</span>
        </div>
        <div className="summary-card">
          <p>Waiting Check In</p>
          <strong>{bookings.filter((b) => b.booking_status === "confirmed" && normalizePayment(b.payment_status) === "paid").length}</strong>
          <span>Confirmed & paid</span>
        </div>
        <div className="summary-card revenue-card">
          <p>Checked In</p>
          <strong>{bookings.filter((b) => b.booking_status === "checked_in").length}</strong>
          <span>Currently staying</span>
        </div>
        <div className="summary-card">
          <p>Checked Out</p>
          <strong>{bookings.filter((b) => b.booking_status === "checked_out").length}</strong>
          <span>Completed stays</span>
        </div>
      </div>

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
          <label className="filter-select">
            <span>Status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked_in">Checked In</option>
              <option value="checked_out">Checked Out</option>
              <option value="pending">Pending</option>
            </select>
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
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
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
                    <td>{formatCurrency(b.total_price)}</td>
                    <td>
                      <span className={`badge ${normalizePayment(b.payment_status)}`}>
                        {b.payment_status || "pending"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${b.booking_status === "cancelled" ? "failed" : b.booking_status === "confirmed" || b.booking_status === "checked_in" || b.booking_status === "checked_out" ? "paid" : ""}`}>
                        {b.booking_status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {b.booking_status === "confirmed" && normalizePayment(b.payment_status) === "paid" && (
                          <button
                            className="primary-button small"
                            onClick={() => handleCheckIn(b.id)}
                            style={{ minHeight: 36, fontSize: "0.85rem" }}
                          >
                            <LogIn size={14} />
                            Check In
                          </button>
                        )}
                        {b.booking_status === "confirmed" && normalizePayment(b.payment_status) !== "paid" && (
                          <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                            Menunggu pembayaran
                          </span>
                        )}
                        {b.booking_status === "checked_in" && (
                          <button
                            className="ghost-button small"
                            onClick={() => handleCheckOut(b.id)}
                          >
                            <LogOut size={14} />
                            Check Out
                          </button>
                        )}
                        {b.booking_status !== "confirmed" && b.booking_status !== "checked_in" && (
                          <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                            {b.booking_status === "checked_out"
                              ? "Done"
                              : b.booking_status === "cancelled"
                              ? "Cancelled"
                              : "Waiting"}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                      Tidak ada booking ditemukan.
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
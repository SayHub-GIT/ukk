import { ArrowLeft, Check, RefreshCw, Search, X, ExternalLink } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import { syncPaymentStatus } from "../services/paymentService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const statusOptions = ["all", "pending", "paid", "confirmed", "checked_in", "checked_out", "cancelled"];

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function AdminPaymentsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);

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

  const handleApprove = async (bookingId) => {
    if (!confirm("Konfirmasi booking ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "confirmed" });
      setTone("success");
      setMessage("Booking berhasil dikonfirmasi.");
      loadData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal mengkonfirmasi booking.");
    }
  };

  const handleCancel = async (bookingId) => {
    if (!confirm("Batalkan booking ini?")) return;
    try {
      await updateBookingStatus(bookingId, { status: "cancelled" });
      setTone("success");
      setMessage("Booking dibatalkan.");
      loadData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal membatalkan booking.");
    }
  };

  const handleSyncPayment = async (invoice) => {
    if (!confirm("Sync status pembayaran dari Midtrans?")) return;
    setSyncing(true);
    try {
      const res = await syncPaymentStatus(invoice);
      if (res.success) {
        setTone("success");
        setMessage(res.message || "Payment status synced.");
        loadData();
      } else {
        setTone("error");
        setMessage(res.message || "Gagal sync payment status.");
      }
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal sync payment status.");
    } finally {
      setSyncing(false);
    }
  };

  const summary = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.booking_status === "pending").length;
    const confirmed = bookings.filter((b) => b.booking_status === "confirmed").length;
    const checkedIn = bookings.filter((b) => b.booking_status === "checked_in").length;
    const paidPending = bookings.filter(
      (b) => normalizePayment(b.payment_status) === "paid" && b.booking_status === "pending"
    ).length;
    return { total, pending, confirmed, checkedIn, paidPending };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        [b.booking_code, b.full_name, b.email, b.room_number, b.room_type]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchesStatus = statusFilter === "all" || b.booking_status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Booking Approval</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Konfirmasi booking customer yang sudah melakukan pembayaran.
            </p>
          </div>
        </div>
        <button className="ghost-button" type="button" onClick={loadData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="summary-grid">
        <div className="summary-card">
          <p>Total Bookings</p>
          <strong>{summary.total}</strong>
          <span>All reservations</span>
        </div>
        <div className="summary-card">
          <p>Need Approval</p>
          <strong>{summary.paidPending}</strong>
          <span>Paid & waiting confirmation</span>
        </div>
        <div className="summary-card">
          <p>Pending</p>
          <strong>{summary.pending}</strong>
          <span>Unpaid / waiting payment</span>
        </div>
        <div className="summary-card revenue-card">
          <p>Confirmed</p>
          <strong>{summary.confirmed}</strong>
          <span>{summary.checkedIn} checked in</span>
        </div>
      </div>

      <div className="content-card">
        <div className="filter-bar" style={{ marginBottom: 16 }}>
          <label className="search-input">
            <Search size={16} />
            <input
              type="text"
              value={search}
              placeholder="Cari booking, guest, room..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="filter-select">
            <span>Status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </option>
              ))}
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
                        <button
                          className="ghost-button small"
                          onClick={() => setSelectedBooking(b)}
                        >
                          View
                        </button>
                        {b.booking_status === "pending" && normalizePayment(b.payment_status) === "paid" && (
                          <button
                            className="icon-action approve"
                            title="Approve"
                            onClick={() => handleApprove(b.id)}
                          >
                            <Check size={16} />
                          </button>
                        )}
                        {b.booking_status === "pending" && normalizePayment(b.payment_status) === "pending" && (
                          <button
                            className="ghost-button small"
                            title="Sync Payment Status"
                            onClick={() => handleSyncPayment(`INV-${b.booking_code}`)}
                            disabled={syncing}
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}
                        {b.booking_status === "pending" && (
                          <button
                            className="icon-action reject"
                            title="Cancel"
                            onClick={() => handleCancel(b.id)}
                          >
                            <X size={16} />
                          </button>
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

      {selectedBooking && (
        <div className="success-modal" onClick={() => setSelectedBooking(null)}>
          <div
            className="success-card booking-detail-card"
            onClick={(e) => e.stopPropagation()}
            style={{ textAlign: "left" }}
          >
            <div className="content-card-heading">
              <div>
                <p className="eyebrow">Booking Detail</p>
                <h2>{selectedBooking.booking_code}</h2>
              </div>
              <button className="ghost-button small" onClick={() => setSelectedBooking(null)}>
                Close
              </button>
            </div>
            <div className="booking-detail-list">
              <div>
                <span>Guest</span>
                <strong>{selectedBooking.full_name}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedBooking.email}</strong>
              </div>
              <div>
                <span>Room</span>
                <strong>{selectedBooking.room_type} - {selectedBooking.room_number}</strong>
              </div>
              <div>
                <span>Check In</span>
                <strong>{formatDate(selectedBooking.check_in)}</strong>
              </div>
              <div>
                <span>Check Out</span>
                <strong>{formatDate(selectedBooking.check_out)}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatCurrency(selectedBooking.total_price)}</strong>
              </div>
              <div>
                <span>Booking Status</span>
                <strong>{selectedBooking.booking_status}</strong>
              </div>
              <div>
                <span>Payment Status</span>
                <strong>{selectedBooking.payment_status || "pending"}</strong>
              </div>
              {selectedBooking.special_request && (
                <div>
                  <span>Request</span>
                  <strong>{selectedBooking.special_request}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
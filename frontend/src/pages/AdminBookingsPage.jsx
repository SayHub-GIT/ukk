import { ArrowLeft, Check, RefreshCw, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getAllBookings, updateBookingStatus } from "../services/bookingService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";

const statusOptions = ["all", "pending", "confirmed", "checked_in", "checked_out", "cancelled"];

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function AdminBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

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
    try {
      await updateBookingStatus(bookingId, { status: "confirmed" });
      setTone("success");
      setMessage("Booking berhasil dikonfirmasi. Kamar telah di-booked.");
      setConfirmAction(null);
      loadData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal mengkonfirmasi booking.");
      setConfirmAction(null);
    }
  };

  const handleReject = async (bookingId) => {
    try {
      await updateBookingStatus(bookingId, { status: "cancelled" });
      setTone("success");
      setMessage("Booking dibatalkan. Kamar kembali available.");
      setConfirmAction(null);
      loadData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal membatalkan booking.");
      setConfirmAction(null);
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
        [b.booking_code, b.full_name, b.room_number, b.room_type]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchesStatus = statusFilter === "all" || b.booking_status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const canApprove = (b) => {
    return b.booking_status === "pending" && normalizePayment(b.payment_status) === "paid";
  };

  const canReject = (b) => {
    return b.booking_status === "pending";
  };

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Bookings</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Kelola dan approve booking customer.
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
          <p>Confirmed</p>
          <strong>{summary.confirmed}</strong>
          <span>Ready for check in</span>
        </div>
        <div className="summary-card revenue-card">
          <p>Checked In</p>
          <strong>{summary.checkedIn}</strong>
          <span>Currently staying</span>
        </div>
      </div>

      <div className="content-card" style={{ padding: 0 }}>
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          padding: "16px 20px",
          borderBottom: "1px solid var(--line)",
          alignItems: "center",
        }}>
          <label className="search-input" style={{ flex: 1, minWidth: 200 }}>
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
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="skeleton-list" style={{ padding: 20 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div className="skeleton-row" key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="table-card desktop-table" style={{ border: 0, borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Booking Code</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Guests</th>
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
                        <strong style={{ fontSize: "0.85rem" }}>{b.booking_code}</strong>
                        <small>{formatDate(b.created_at)}</small>
                      </td>
                      <td>
                        <strong>{b.full_name || "-"}</strong>
                        <small>{b.email}</small>
                      </td>
                      <td>
                        <strong>{b.room_type}</strong>
                        <small>Room {b.room_number}</small>
                      </td>
                      <td>{formatDate(b.check_in)}</td>
                      <td>{formatDate(b.check_out)}</td>
                      <td>
                        {Number(b.adult_guest || 0) + Number(b.child_guest || 0)}
                        <small style={{ fontSize: "0.7rem" }}>
                          {b.adult_guest > 0 ? ` ${b.adult_guest}A` : ""}
                          {b.child_guest > 0 ? ` ${b.child_guest}C` : ""}
                        </small>
                      </td>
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
                          <button className="ghost-button small" onClick={() => setSelectedBooking(b)}>
                            View
                          </button>
                          {canApprove(b) && (
                            <button
                              className="icon-action approve"
                              title="Approve"
                              onClick={() => setConfirmAction({ type: "approve", id: b.id, label: b.booking_code })}
                            >
                              <Check size={16} />
                            </button>
                          )}
                          {canReject(b) && (
                            <button
                              className="icon-action reject"
                              title="Reject"
                              onClick={() => setConfirmAction({ type: "reject", id: b.id, label: b.booking_code })}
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
                      <td colSpan={10} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                        Tidak ada booking ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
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
                <strong>{selectedBooking.room_type} - Room {selectedBooking.room_number}</strong>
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
                <span>Guests</span>
                <strong>
                  {Number(selectedBooking.adult_guest || 0) + Number(selectedBooking.child_guest || 0)} persons
                  <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: "0.85rem" }}>
                    ({selectedBooking.adult_guest || 0} adults{Number(selectedBooking.child_guest) > 0 ? `, ${selectedBooking.child_guest} children` : ""})
                  </span>
                </strong>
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
              <div>
                <span>Created</span>
                <strong>{formatDate(selectedBooking.created_at)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Action Modal */}
      {confirmAction && (
        <div className="success-modal" onClick={() => setConfirmAction(null)}>
          <div
            className="success-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 420, width: "calc(100% - 24px)" }}
          >
            {confirmAction.type === "approve" ? (
              <>
                <h2 style={{ marginBottom: 8 }}>Confirm Approval</h2>
                <p style={{ color: "var(--muted)", marginBottom: 20 }}>
                  Approve booking <strong>{confirmAction.label}</strong>?<br />
                  Room akan di-set ke "booked" dan customer akan mendapat konfirmasi.
                </p>
                <div className="row-actions" style={{ justifyContent: "center" }}>
                  <button className="ghost-button" onClick={() => setConfirmAction(null)}>
                    Cancel
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => handleApprove(confirmAction.id)}
                  >
                    Approve
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ marginBottom: 8 }}>Confirm Rejection</h2>
                <p style={{ color: "var(--muted)", marginBottom: 20 }}>
                  Reject booking <strong>{confirmAction.label}</strong>?<br />
                  Booking akan di-cancel dan room akan kembali available.
                </p>
                <div className="row-actions" style={{ justifyContent: "center" }}>
                  <button className="ghost-button" onClick={() => setConfirmAction(null)}>
                    Keep
                  </button>
                  <button
                    className="primary-button"
                    style={{ background: "var(--red)", borderColor: "var(--red)" }}
                    onClick={() => handleReject(confirmAction.id)}
                  >
                    Reject
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

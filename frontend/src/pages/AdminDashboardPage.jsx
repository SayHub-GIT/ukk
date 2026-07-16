import { ArrowLeft, RefreshCw, Building2, Users, CalendarDays, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats } from "../services/dashboardService";
import { getAllBookings } from "../services/bookingService";
import { getAllPayments } from "../services/paymentService";
import { getRooms } from "../services/roomService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getDashboardStats(),
      getAllBookings(),
      getAllPayments(),
      getRooms(),
    ])
      .then(([statsRes, bookingRes, paymentRes, roomRes]) => {
        setStats(statsRes.data);
        setBookings(bookingRes.data || []);
        setPayments(paymentRes.data || []);
        setRooms(roomRes.data || []);
      })
      .catch((err) => {
        if (!navigator.onLine) {
          setError("Tidak dapat mengambil data server. Mode offline.");
        } else {
          setError(err.response?.data?.message || "Gagal memuat data dashboard.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    Promise.all([
      getDashboardStats(),
      getAllBookings(),
      getAllPayments(),
      getRooms(),
    ])
      .then(([statsRes, bookingRes, paymentRes, roomRes]) => {
        setStats(statsRes.data);
        setBookings(bookingRes.data || []);
        setPayments(paymentRes.data || []);
        setRooms(roomRes.data || []);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Gagal memuat data dashboard.");
      })
      .finally(() => setLoading(false));
  };

  const recentBookings = bookings.slice(0, 8);
  const recentPayments = payments.slice(0, 8);
  const bookedRooms = rooms.filter((r) => r.room_status === "booked" || r.room_status === "occupied").length;
  const maintenanceRooms = rooms.filter((r) => r.room_status === "maintenance").length;
  const availableRooms = rooms.filter((r) => r.room_status === "available").length;
  const occupancyPct = rooms.length > 0 ? Math.round((bookedRooms / rooms.length) * 100) : 0;
  const confirmPct = stats?.booking?.total_booking > 0
    ? Math.round(((stats.booking.confirmed_booking + stats.booking.checked_in + stats.booking.checked_out) / stats.booking.total_booking) * 100)
    : 0;

  const normalizePayment = (value) => {
    const s = String(value || "").toLowerCase();
    if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
    if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
    return "pending";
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
            <h1>Hotel Administration</h1>
          </div>
        </div>
        <button className="ghost-button" type="button" onClick={handleRefresh}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="status-message error">{error}</div>}

      {loading ? (
        <div className="skeleton-list">
          {Array.from({ length: 8 }).map((_, i) => (
            <div className="skeleton-row" key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="summary-grid">
            <div className="summary-card">
              <p><Building2 size={18} style={{ verticalAlign: "middle", marginRight: 6 }} /> Total Rooms</p>
              <strong>{stats?.room?.total_room || 0}</strong>
              <span>{rooms.length} total registered</span>
            </div>
            <div className="summary-card">
              <p>Available Rooms</p>
              <strong style={{ color: "var(--green)" }}>{availableRooms}</strong>
              <span>{occupancyPct}% occupancy rate</span>
            </div>
            <div className="summary-card">
              <p>Occupied / Booked</p>
              <strong style={{ color: "var(--gold-dark)" }}>{bookedRooms}</strong>
              <span>{maintenanceRooms} in maintenance</span>
            </div>
            <div className="summary-card">
              <p><CalendarDays size={18} style={{ verticalAlign: "middle", marginRight: 6 }} /> Total Bookings</p>
              <strong>{stats?.booking?.total_booking || 0}</strong>
              <span>{confirmPct}% conversion rate</span>
            </div>
            <div className="summary-card">
              <p>Pending Bookings</p>
              <strong>{stats?.booking?.pending_booking || 0}</strong>
              <span>Waiting payment or approval</span>
            </div>
            <div className="summary-card">
              <p>Confirmed</p>
              <strong>{stats?.booking?.confirmed_booking || 0}</strong>
              <span>Ready for check in</span>
            </div>
            <div className="summary-card">
              <p>Checked In</p>
              <strong>{stats?.booking?.checked_in || 0}</strong>
              <span>Currently staying</span>
            </div>
            <div className="summary-card">
              <p>Checked Out</p>
              <strong>{stats?.booking?.checked_out || 0}</strong>
              <span>Completed stays</span>
            </div>
            <div className="summary-card revenue-card">
              <p><TrendingUp size={18} style={{ verticalAlign: "middle", marginRight: 6 }} /> Total Revenue</p>
              <strong>{formatCurrency(stats?.payment?.revenue || 0)}</strong>
              <span>From successful payments</span>
            </div>
            <div className="summary-card">
              <p><Users size={18} style={{ verticalAlign: "middle", marginRight: 6 }} /> Registered Guests</p>
              <strong>{stats?.customer?.total_customer || 0}</strong>
              <span>Total customers</span>
            </div>
          </div>

      
          {/* Recent Bookings */}
          <div className="content-card">
            <div className="content-card-heading">
              <div>
                <h2>Recent Bookings</h2>
                <p>8 booking terakhir</p>
              </div>
            </div>
            <div className="table-card desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.booking_code}</strong></td>
                      <td>{b.full_name || "-"}</td>
                      <td>{b.room_type} <small>{b.room_number}</small></td>
                      <td>{formatDate(b.check_in)}</td>
                      <td>{formatDate(b.check_out)}</td>
                      <td>{formatCurrency(b.total_price)}</td>
                      <td>
                        <span className={`badge ${b.booking_status === "cancelled" ? "failed" : b.booking_status === "confirmed" || b.booking_status === "checked_in" || b.booking_status === "checked_out" ? "paid" : ""}`}>
                          {b.booking_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recentBookings.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                        Belum ada booking.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Payments */}
          <div className="content-card">
            <div className="content-card-heading">
              <div>
                <h2>Recent Payments</h2>
                <p>8 transaksi terakhir</p>
              </div>
            </div>
            <div className="table-card desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Guest</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPayments.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.invoice_number}</strong></td>
                      <td>{p.full_name || "-"}</td>
                      <td>{formatCurrency(p.amount)}</td>
                      <td>{p.payment_method || "-"}</td>
                      <td>
                        <span className={`badge ${normalizePayment(p.payment_status)}`}>
                          {p.payment_status}
                        </span>
                      </td>
                      <td>{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                  {recentPayments.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                        Belum ada transaksi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

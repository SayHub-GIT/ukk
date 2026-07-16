import { ArrowLeft,} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBookingById } from "../services/bookingService";
import StatusMessage from "../components/StatusMessage";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function ReceptionistBookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getBookingById(id);
        setBooking(res.data);
      } catch (err) {
        setError("Booking tidak ditemukan.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) {
    return (
      <section className="dashboard-page">
        <div className="page-heading">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} />
            </button>
            <h1>Loading...</h1>
          </div>
        </div>
      </section>
    );
  }

  if (error || !booking) {
    return (
      <section className="dashboard-page">
        <div className="page-heading">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} />
            </button>
            <h1>Booking Tidak Ditemukan</h1>
          </div>
        </div>
        <StatusMessage tone="error">{error}</StatusMessage>
      </section>
    );
  }

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Receptionist Panel</p>
            <h1>Booking Detail</h1>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="booking-detail-card">
          <div className="content-card-heading">
            <div>
              <p className="eyebrow">Booking Code</p>
              <h2>{booking.booking_code}</h2>
            </div>
            <span className={`badge ${normalizePayment(booking.payment_status)}`}>
              {booking.payment_status || "pending"}
            </span>
          </div>

          <div className="form-grid" style={{ marginTop: 16 }}>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Guest Name</p>
              <p style={{ fontWeight: 700 }}>{booking.full_name || "-"}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Email</p>
              <p style={{ fontWeight: 700 }}>{booking.email || "-"}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Phone</p>
              <p style={{ fontWeight: 700 }}>{booking.phone || "-"}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Guest Count</p>
              <p style={{ fontWeight: 700 }}>{booking.guest_count || 1} persons</p>
            </div>
          </div>

          <hr style={{ margin: "16px 0", borderColor: "var(--line)" }} />

          <div className="form-grid">
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Room Type</p>
              <p style={{ fontWeight: 700 }}>{booking.room_type || "-"}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Room Number</p>
              <p style={{ fontWeight: 700 }}>{booking.room_number || "-"}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Check In</p>
              <p style={{ fontWeight: 700 }}>{formatDate(booking.check_in)}</p>
            </div>
            <div>
              <p style={{ color: "var(--muted)", marginBottom: 4 }}>Check Out</p>
              <p style={{ fontWeight: 700 }}>{formatDate(booking.check_out)}</p>
            </div>
          </div>

          <hr style={{ margin: "16px 0", borderColor: "var(--line)" }} />

          <div>
            <p style={{ color: "var(--muted)", marginBottom: 4 }}>Total Price</p>
            <p style={{ fontWeight: 900, fontSize: "1.2rem" }}>
              {formatCurrency(booking.total_price)}
            </p>
          </div>

          <hr style={{ margin: "16px 0", borderColor: "var(--line)" }} />

          <div>
            <p style={{ color: "var(--muted)", marginBottom: 4 }}>Booking Status</p>
            <span className={`badge ${booking.booking_status === "cancelled" ? "failed" : "paid"}`}>
              {booking.booking_status}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
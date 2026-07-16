import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getMyPayments, createPayment } from "../services/paymentService";
import { getMyBookings } from "../services/bookingService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState(null);
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const [pRes, bRes] = await Promise.all([getMyPayments(), getMyBookings()]);
        if (!active) return;

        const found = (pRes.data || []).find((p) => String(p.id) === String(id));
        setPayment(found || null);

        const foundBooking = (bRes.data || []).find((b) => found && b.id === found.booking_id);
        setBooking(foundBooking || null);
      } catch (err) {
        setTone("error");
        setMessage(err.response?.data?.message || "Unable to load payment details.");
      } finally {
        setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [id]);

  const refresh = async () => {
    setLoading(true);
    try {
      const pRes = await getMyPayments();
      const found = (pRes.data || []).find((p) => String(p.id) === String(id));
      setPayment(found || null);
      setTone("success");
      setMessage("Payment status refreshed.");
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Unable to refresh.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = async () => {
    if (!payment) return;
    setProcessing(true);
    setMessage("");
    setTone("info");

    try {
      // Try to re-create a payment transaction for this booking (may return 409)
      const result = await createPayment({ booking_id: Number(payment.booking_id), payment_method: "midtrans_snap" });

      const snapToken = result.data?.snap_token;
      const redirectUrl = result.data?.redirect_url;

      if (snapToken && window?.snap?.pay) {
        window.snap.pay(snapToken, {
          onSuccess: function (res) {
            void refresh();
          },
          onPending: function (res) {
            void refresh();
          },
          onError: function () {
            setTone("error");
            setMessage("Payment could not be completed.");
          },
          onClose: function () {},
        });
        return;
      }

      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
    } catch (err) {
      // If payment already exists, instruct user to use My Payments list
      setTone("error");
      setMessage(err.response?.data?.message || "Unable to initiate payment. Please check your payments list.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <section className="dashboard-page">
        <div className="empty-state">Loading payment...</div>
      </section>
    );
  }

  if (!payment) {
    return (
      <section className="dashboard-page">
        <div className="homepage-state">
          <p>We could not find that payment.</p>
          <Link className="ghost-button" to="/payments">
            My payments
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Payment</p>
          <h1>Invoice {payment.invoice_number}</h1>
        </div>
        <button className="ghost-button" type="button" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="auth-panel">
        <h2>Booking information</h2>
        <div className="booking-detail-list">
          <div>
            <span>Room</span>
            <strong>{payment.room_type || "-"} {payment.room_number ? `· Room ${payment.room_number}` : ""}</strong>
          </div>
          <div>
            <span>Amount</span>
            <strong>{formatCurrency(payment.amount)}</strong>
          </div>
          <div>
            <span>Payment method</span>
            <strong>{payment.payment_method}</strong>
          </div>
          <div>
            <span>Payment status</span>
            <strong>{payment.payment_status}</strong>
          </div>
          <div>
            <span>Booking code</span>
            <strong>{payment.booking_code}</strong>
          </div>
          <div>
            <span>Date</span>
            <strong>{formatDate(payment.created_at)}</strong>
          </div>
          {booking && (
            <>
              <div>
                <span>Check in</span>
                <strong>{booking.check_in}</strong>
              </div>
              <div>
                <span>Check out</span>
                <strong>{booking.check_out}</strong>
              </div>
              <div>
                <span>Guests</span>
                <strong>{Number(booking.adult_guest || 0) + Number(booking.child_guest || 0)}</strong>
              </div>
            </>
          )}
        </div>

        <div style={{ marginTop: 18 }}>
          {payment.payment_status === "pending" ? (
            <>
              <button className="primary-button" disabled={processing} onClick={handlePayNow}>
                {processing ? "Opening payment..." : "Pay now"}
              </button>
              <button className="ghost-button" style={{ marginLeft: 12 }} onClick={refresh}>
                Refresh status
              </button>
            </>
          ) : (
            <Link className="primary-button" to="/" replace>
              Back home
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

import { ExternalLink, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getMyPayments } from "../services/paymentService";
import { formatDate, formatRupiah } from "../utils/formatters";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [loading, setLoading] = useState(true);

  const loadPayments = async ({ showLoading = true } = {}) => {
    if (showLoading) setLoading(true);
    try {
      const result = await getMyPayments();
      setPayments(result.data || []);
    } catch (error) {
      setTone("error");
      setMessage(error.response?.data?.message || "Gagal memuat pembayaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getMyPayments()
      .then((result) => {
        if (active) setPayments(result.data || []);
      })
      .catch((error) => {
        if (active) {
          setTone("error");
          setMessage(error.response?.data?.message || "Gagal memuat pembayaran.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Payments</p>
          <h1>Your reservations and invoices</h1>
        </div>
        <button className="ghost-button" type="button" onClick={loadPayments}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <PaymentTable loading={loading} payments={payments} />
    </section>
  );
}

function PaymentTable({ loading, payments }) {
  if (loading) {
    return <div className="empty-state">Loading payments...</div>;
  }

  if (!payments.length) {
    return <div className="empty-state">No payments found yet.</div>;
  }

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Room</th>
            <th>Method</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td>
                <strong>{payment.invoice_number}</strong>
                <small>{payment.booking_code}</small>
              </td>
              <td>
                {payment.room_type || "-"}
                <small>{payment.room_number ? `Room ${payment.room_number}` : ""}</small>
              </td>
              <td>{payment.payment_method || "-"}</td>
              <td>{formatRupiah(payment.amount)}</td>
              <td>
                <span className={`badge ${payment.payment_status}`}>{payment.payment_status}</span>
              </td>
              <td>{formatDate(payment.created_at)}</td>
              <td>
                <Link className="ghost-button small" to={`/payments/${payment.id}`}>
                  {payment.payment_status === "pending" ? "Pay now" : "View"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-note">
        <ExternalLink size={14} />
        Open an invoice to continue payment through Midtrans.
      </p>
    </div>
  );
}

import { ArrowLeft, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { getAllPayments } from "../services/paymentService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";

const normalizePayment = (value) => {
  const s = String(value || "").toLowerCase();
  if (["paid", "settlement", "capture", "success"].includes(s)) return "paid";
  if (["failed", "cancel", "deny", "expire"].includes(s)) return "failed";
  return "pending";
};

export default function AdminPaymentsTransactionsPage() {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await getAllPayments();
      setPayments(res.data || []);
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal memuat data transaksi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPayments = useMemo(() => {
    const q = search.toLowerCase();
    return payments.filter((p) => {
      return (
        !q ||
        [p.invoice_number, p.booking_code, p.full_name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [payments, search]);

  const summary = useMemo(() => {
    const total = payments.length;
    const paid = payments.filter((p) => normalizePayment(p.payment_status) === "paid").length;
    const pending = payments.filter((p) => normalizePayment(p.payment_status) === "pending").length;
    const failed = payments.filter((p) => normalizePayment(p.payment_status) === "failed").length;
    const revenue = payments
      .filter((p) => normalizePayment(p.payment_status) === "paid")
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return { total, paid, pending, failed, revenue };
  }, [payments]);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Payments</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Riwayat transaksi pembayaran.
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
          <p>Total Transaksi</p>
          <strong>{summary.total}</strong>
          <span>All transactions</span>
        </div>
        <div className="summary-card revenue-card">
          <p>Total Revenue</p>
          <strong>{formatCurrency(summary.revenue)}</strong>
          <span>From paid transactions</span>
        </div>
        <div className="summary-card">
          <p>Paid</p>
          <strong style={{ color: "var(--green)" }}>{summary.paid}</strong>
          <span>Successful payments</span>
        </div>
        <div className="summary-card">
          <p>Pending</p>
          <strong style={{ color: "var(--gold-dark)" }}>{summary.pending}</strong>
          <span>Waiting payment</span>
        </div>
        <div className="summary-card">
          <p>Failed</p>
          <strong style={{ color: "var(--red)" }}>{summary.failed}</strong>
          <span>Failed / expired</span>
        </div>
      </div>

      <div className="content-card" style={{ padding: 0 }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)" }}>
          <label className="search-input" style={{ width: "100%", maxWidth: 400 }}>
            <Search size={16} />
            <input
              type="text"
              value={search}
              placeholder="Cari invoice, booking code, guest..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <div className="skeleton-list" style={{ padding: 20 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div className="skeleton-row" key={i} />
            ))}
          </div>
        ) : (
          <div className="table-card desktop-table" style={{ border: 0, borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Booking Code</th>
                  <th>Guest</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.invoice_number}</strong></td>
                    <td>{p.booking_code}</td>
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
                {filteredPayments.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                      Tidak ada transaksi ditemukan.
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

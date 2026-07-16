import { CheckCircle2, CircleAlert, Clock3 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const statusMap = {
  success: {
    icon: CheckCircle2,
    title: "Payment completed",
    description: "Your reservation is confirmed and the invoice is ready.",
    tone: "success",
  },
  failed: {
    icon: CircleAlert,
    title: "Payment could not be completed",
    description: "Your booking remains available. Please try again or contact support.",
    tone: "error",
  },
  pending: {
    icon: Clock3,
    title: "Payment is pending",
    description: "We are waiting for the payment provider to confirm the transaction.",
    tone: "info",
  },
};

export default function PaymentResultPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const status = params.get("status") || "pending";
  const config = statusMap[status] || statusMap.pending;
  const Icon = config.icon;

  return (
    <section className="dashboard-page">
      <div className="homepage-state">
        <div className={`status-card ${config.tone}`}>
          <Icon size={44} />
          <h1>{config.title}</h1>
          <p>{config.description}</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/reservations">
              View reservations
            </Link>
            <Link className="ghost-button" to="/payments">
              Payment history
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

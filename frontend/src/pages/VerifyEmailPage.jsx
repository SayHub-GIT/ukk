import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { verifyEmail } from "../services/authService";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: "loading", message: "Memverifikasi email..." });

  useEffect(() => {
    let active = true;

    verifyEmail(token)
      .then((result) => {
        if (active) setState({ status: "success", message: result.message });
      })
      .catch((error) => {
        if (active) {
          setState({
            status: "error",
            message: error.response?.data?.message || "Verifikasi email gagal.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const Icon = state.status === "error" ? XCircle : CheckCircle2;

  return (
    <section className="auth-page">
      <div className="auth-panel center">
        <Icon className={`verify-icon ${state.status}`} size={44} />
        <h1>Email verification</h1>
        <p className="muted">{state.message}</p>
        <Link className="primary-button full" to="/login">
          Continue to login
        </Link>
      </div>
    </section>
  );
}

import { LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { useAuth } from "../hooks/useAuth";
import CaptchaField from "../components/CaptchaField";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [captcha, setCaptcha] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const loadCaptcha = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/captcha`, {
        credentials: "include",
      });
      const data = await response.json();
      setCaptchaQuestion(data.question);
      setCaptcha("");
      setCaptchaError("");
    } catch {
      setCaptchaQuestion("Unable to load captcha.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setCaptchaError("");
    setSubmitting(true);

    // Check if online before submitting
    if (!navigator.onLine) {
      setMessage("Tidak ada koneksi internet.");
      setSubmitting(false);
      return;
    }

    try {
      await login({ ...form, captcha_answer: captcha });
      navigate(location.state?.from?.pathname || "/payments", { replace: true });
    } catch (error) {
      const response = error.response?.data;
      setMessage(response?.message || "Login gagal. Periksa kembali data Anda.");
      if (response?.message === "Captcha is incorrect.") {
        setCaptchaError(response.message);
        await loadCaptcha();
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    void loadCaptcha();
  }, []);

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <p className="eyebrow">Member Access</p>
        <h1>Welcome back</h1>
        <p className="muted">Login to continue your booking and payment experience.</p>

        <StatusMessage tone="error">{message}</StatusMessage>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <div className="input-shell">
              <Mail size={18} />
              <input
                autoComplete="email"
                name="email"
                onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))}
                required
                type="email"
                value={form.email}
              />
            </div>
          </label>

          <label>
            <span>Password</span>
            <div className="input-shell">
              <LockKeyhole size={18} />
              <input
                autoComplete="current-password"
                name="password"
                onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))}
                required
                type="password"
                value={form.password}
              />
            </div>
          </label>

          <CaptchaField
            question={captchaQuestion}
            answer={captcha}
            onAnswerChange={setCaptcha}
            onRefresh={loadCaptcha}
            error={captchaError}
          />

          <button className="primary-button full" disabled={submitting} type="submit">
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          New guest? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}

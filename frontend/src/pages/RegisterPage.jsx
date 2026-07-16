import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage";
import { register } from "../services/authService";
import CaptchaField from "../components/CaptchaField";

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  identity_number: "",
  password: "",
  confirm_password: "",
};

export default function RegisterPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [captcha, setCaptcha] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setErrors({});
    setCaptchaError("");
    setSubmitting(true);

    // Check if online before submitting
    if (!navigator.onLine) {
      setTone("error");
      setMessage("Tidak ada koneksi internet. Registrasi tidak dapat diproses.");
      setSubmitting(false);
      return;
    }

    try {
      const result = await register({ ...form, captcha_answer: captcha });
      setTone("success");
      setMessage(result.message);
      setForm(initialForm);
      setCaptcha("");
      await loadCaptcha();
    } catch (error) {
      const response = error.response?.data;
      setTone("error");
      setMessage(response?.message || "Registrasi gagal. Silakan coba lagi.");
      setErrors(response?.errors || {});
      if (response?.message === "Captcha is incorrect.") {
        setCaptchaError(response.message);
        await loadCaptcha();
      }
    } finally {
      setSubmitting(false);
    }
  };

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

  useEffect(() => {
    void loadCaptcha();
  }, []);

  return (
    <section className="auth-page wide">
      <div className="auth-panel">
        <p className="eyebrow">Guest Registration</p>
        <h1>Create your stay profile</h1>
        <p className="muted">Your email will receive a verification link after registration.</p>

        <StatusMessage tone={tone}>{message}</StatusMessage>

        <form className="form-grid" onSubmit={handleSubmit}>
          <Field error={errors.full_name} label="Full name">
            <input
              autoComplete="name"
              onChange={(event) => updateField("full_name", event.target.value)}
              required
              value={form.full_name}
            />
          </Field>

          <Field error={errors.email} label="Email">
            <input
              autoComplete="email"
              onChange={(event) => updateField("email", event.target.value)}
              required
              type="email"
              value={form.email}
            />
          </Field>

          <Field error={errors.phone} label="Phone">
            <input
              autoComplete="tel"
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="081234567890"
              required
              value={form.phone}
            />
          </Field>

          <Field error={errors.identity_number} label="NIK">
            <input
              inputMode="numeric"
              maxLength={16}
              onChange={(event) => updateField("identity_number", event.target.value)}
              required
              value={form.identity_number}
            />
          </Field>

          <Field error={errors.password} label="Password">
            <input
              autoComplete="new-password"
              onChange={(event) => updateField("password", event.target.value)}
              required
              type="password"
              value={form.password}
            />
          </Field>

          <Field error={errors.confirm_password} label="Confirm password">
            <input
              autoComplete="new-password"
              onChange={(event) => updateField("confirm_password", event.target.value)}
              required
              type="password"
              value={form.confirm_password}
            />
          </Field>

          <div className="grid-span">
            <CaptchaField
              question={captchaQuestion}
              answer={captcha}
              onAnswerChange={setCaptcha}
              onRefresh={loadCaptcha}
              error={captchaError}
            />
          </div>

          <button className="primary-button full grid-span" disabled={submitting} type="submit">
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
}

function Field({ children, error, label }) {
  return (
    <label>
      <span>{label}</span>
      {children}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}

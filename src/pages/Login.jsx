import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const redirect = new URLSearchParams(search).get("redirect") || "/perfil";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(form.email, form.password);
      navigate(redirect.startsWith("/") ? redirect : "/perfil");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.error"));
    } finally {
      setLoading(false);
    }
  }
  return <section className="auth-page">
      <img className="auth-bg" src="/images/login-folhas.jpg" alt="Folhas tropicais contra o céu azul" />
      <div className="auth-inner">
        <h1 className="auth-title">{t("auth.loginTitle")}</h1>
        <div className="auth-box">
          <h2>{t("auth.loginTitle")}:</h2>
          <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
            <div className="field">
              <label htmlFor="email">{t("auth.email")}:</label>
              <input
    id="email"
    type="email"
    autoComplete="email"
    className="input"
    value={form.email}
    onChange={(e) => setForm({ ...form, email: e.target.value })}
    required
  />
            </div>
            <div className="field">
              <label htmlFor="password">{t("auth.password")}:</label>
              <input
    id="password"
    type="password"
    autoComplete="current-password"
    className="input"
    value={form.password}
    onChange={(e) => setForm({ ...form, password: e.target.value })}
    required
  />
            </div>
            <div className="auth-row">
              <Link href="/esqueci-senha" className="auth-link">
                {t("auth.resetLink")}
              </Link>
            </div>
            {error ? <div className="form-error">{error}</div> : null}
            <button type="submit" className="btn btn--navy btn--block" disabled={loading}>
              {loading ? t("ui.loading") : t("auth.submit")}
            </button>
          </form>
          <p className="auth-alt">
            {t("auth.backLogin", { action: "Criar conta" })}{" "}
            <Link href={`/cadastro${search ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}>{t("auth.backRegister")}</Link>
          </p>
        </div>
      </div>
    </section>;
}
export {
  Login as default
};

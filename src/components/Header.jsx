import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import LanguageToggle from "./LanguageToggle";
import { useAuth } from "@/contexts/AuthContext";

const BrazilFlag = () => (
  <svg className="brazil-flag" viewBox="0 0 720 504" role="img" aria-label="Bandeira do Brasil">
    <rect width="720" height="504" fill="#009c3b" />
    <polygon points="360,42 690,252 360,462 30,252" fill="#ffdf00" />
    <circle cx="360" cy="252" r="126" fill="#002776" />
    <path d="M238 222c70-30 175-26 244 18" stroke="#fff" strokeWidth="18" fill="none" />
  </svg>
);

const UKFlag = () => (
  <svg className="brazil-flag" viewBox="0 0 720 504" role="img" aria-label="Bandeira do Reino Unido">
    <rect width="720" height="504" fill="#00247d" />
    <rect width="720" height="504" fill="#fff" opacity={0} />
    <path
      d="M0 0h720v504H0z"
      fill="#fff"
    />
    <path
      d="M360 0v504M0 252h720"
      stroke="#fff"
      strokeWidth="60"
      fill="none"
    />
    <path
      d="M0 0h720v504H0zM720 0L0 504M0 0L720 504"
      stroke="#cf142b"
      strokeWidth="60"
      fill="none"
    />
    <path
      d="M360 0v504M0 252h720"
      stroke="#cf142b"
      strokeWidth="30"
      fill="none"
    />
  </svg>
);

const EXPLORE_ITEMS = [
  { label: "explore.beaches", href: "/explore?categoria=praias" },
  { label: "explore.points", href: "/explore?categoria=pontos" },
  { label: "explore.activities", href: "/explore?categoria=atividades" },
  { label: "explore.eat", href: "/explore?categoria=restaurantes" },
  { label: "explore.stay", href: "/explore?categoria=hospedagens" }
];

function Header() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);
  useEffect(() => {
    setOpen(false);
  }, [location]);
  const isActive = (path) => path === "/" ? location === "/" : location.startsWith(path);
  const loginHref = `/login?redirect=${encodeURIComponent(location)}`;

  async function handleLogout() {
    await logout();
    toast.success(t("auth.successLogout") ?? "Sessão encerrada.");
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Caragua360 — página inicial">
          <span className="brand-word">
            CARAGUA360<span className="brand-dot"></span>
          </span>
          <LanguageToggle />
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-label={t("openMenu")}
          onClick={() => setOpen((value) => !value)}
        >
          {t("openMenu")}
        </button>

        <nav className={`main-nav ${open ? "is-open" : ""}`} aria-label="Navegação principal">
          <Link
            href="/"
            onClick={closeMenu}
            className={`nav-link ${isActive("/") ? "is-active" : ""}`}
          >
            {t("nav.home")}
          </Link>
          <div className="nav-item">
            <Link
              href="/explore"
              onClick={closeMenu}
              className={`nav-link flex items-center ${isActive("/explore") || isActive("/destino") || isActive("/detalhe") ? "is-active" : ""}`}
            >
              {t("nav.explore")}<span className="nav-caret nav_sumir">▼</span>
            </Link>
            <div className="nav-dropdown">
              {EXPLORE_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} onClick={closeMenu}>
                  {t(item.label)}
                </Link>
              ))}
            </div>
          </div>
          <Link
            href="/eventos"
            onClick={closeMenu}
            className={`nav-link ${isActive("/eventos") ? "is-active" : ""}`}
          >
            {t("nav.events")}
          </Link>
          <Link
            href="/preservacao"
            onClick={closeMenu}
            className={`nav-link ${isActive("/preservacao") ? "is-active" : ""}`}
          >
            {t("nav.preservation")}
          </Link>
          <Link
            href="/roteiros"
            onClick={closeMenu}
            className={`nav-link ${isActive("/roteiros") ? "is-active" : ""}`}
          >
            {t("nav.itineraries")}
          </Link>
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={closeMenu}
              className={`nav-link ${isActive("/admin") ? "is-active" : ""}`}
            >
              {t("nav.admin")}
            </Link>
          )}
        </nav>

        <div className="header-auth">
          {user ? (
            <>
              <Link href="/perfil" className="btn btn--cream btn--sm">
                {t("profile")}
              </Link>
              <button type="button" className="logout-btn" onClick={handleLogout}>
                {t("logout")}
              </button>
            </>
          ) : (
            <Link href={loginHref} className="btn btn--outline btn--sm">
              {t("login")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export { Header as default };

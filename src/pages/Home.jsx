import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { api } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

function CountUp({ end, suffix = "", duration = 4500, visible }) {
  const [display, setDisplay] = useState("0");
  const startRef = useRef(null);
  const rafRef = useRef(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!visible) {
      setDisplay("0");
      startRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    if (!startRef.current) startRef.current = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(end * ease);
      setDisplay(current.toLocaleString(i18n.language === "pt" ? "pt-BR" : "en-US"));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible, end, duration, i18n.language]);

  return <>{display}{suffix}</>;
}

function Home() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [surprising, setSurprising] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const statSectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    const el = statSectionRef.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function surprise() {
    setSurprising(true);
    try {
      const result = await api.get("/locals/random");
      if (result.local) navigate(`/destino/${result.local.id}`);
    } catch {
      navigate("/explore");
    } finally {
      setSurprising(false);
    }
  }
  const exploreHref = user ? "/explore" : "/login?redirect=%2Fexplore";
  return <div>
      <section className="hero">
        <img className="hero-bg" src="/images/hero-caraguatatuba.jpg" alt={t("home.photoCredit")} />
        <div className="hero-content fade-up">
          <h1>{t("home.title")}</h1>
          <p className="hero-sub">
            {t("home.subtitle")}
          </p>
          <Link href={exploreHref} className="btn btn--yellow">
            {t("home.exploreBtn")}
          </Link>
        </div>
        <span className="hero-caption">{t("home.photoCredit")}</span>
      </section>

      <section className="section section--navy" ref={statSectionRef}>
        <div className="container split">
          <div>
            <p className="eyebrow">{t("home.cityEyebrow")}</p>
            <h2 className="split-title">{t("home.citySectionTitle")}</h2>
            <p className="split-text">
              {t("home.cityText")}
            </p>
            <div className="stat-row">
              <div>
                <div className="stat-value">
                  <CountUp end={17} visible={statsVisible} />
                </div>
                <div className="stat-label">{t("home.stats.beaches")}</div>
              </div>
              <div>
                <div className="stat-value">
                  <CountUp end={143291} suffix=" mil" visible={statsVisible} />
                </div>
                <div className="stat-label">{t("home.stats.inhabitants")}</div>
              </div>
              <div>
                <div className="stat-value">
                  <CountUp end={35947} suffix=" ha" visible={statsVisible} />
                </div>
                <div className="stat-label">{t("home.stats.hectares")}</div>
              </div>
            </div>
          </div>
          <div className="split-media">
            <img src="/images/cidade-garca-barco.jpg" alt="Garça branca sobre um barco pesqueiro em Caraguatatuba" />
          </div>
        </div>
      </section>

      <section className="banner">
        <img src="/images/destino-tamandua.jpg" alt={t("home.photoCreditBanner")} />
        <div className="banner-content">
          <h2>{t("home.surpriseTitle")}</h2>
          <p style={{ color: "rgba(246,240,225,0.8)", fontSize: "clamp(15px, 1.4vw, 18px)", maxWidth: 640, margin: "14px auto 26px", lineHeight: 1.6 }}>
            {t("home.surpriseText")}
          </p>
          <button type="button" className="btn btn--navy" onClick={surprise} disabled={surprising}>
            {surprising ? t("home.surpriseSearching") : t("home.surpriseBtn")}
          </button>
        </div>
        <span className="caption">{t("home.photoCreditBanner")}</span>
      </section>

      <section className="section section--navy">
        <div className="container experience">
          <p className="eyebrow">{t("home.experiencesEyebrow")}</p>
          <h2>{t("home.experiencesTitle")}</h2>
          <p style={{ color: "rgba(246,240,225,0.8)", fontSize: "clamp(16px, 1.5vw, 20px)", maxWidth: 720, margin: "14px auto 26px", lineHeight: 1.6 }}>
            {t("home.experiencesText")}
          </p>
          <figure className="experience-figure">
            <img src="/images/macc-exposicao.jpg" alt={t("home.experienceCaption")} />
          </figure>
          <p className="experience-caption">{t("home.experienceCaption")}</p>
          <Link href={user ? "/explore?categoria=pontos" : "/login?redirect=%2Fexplore%3Fcategoria%3Dpontos"} className="btn btn--cream">
            {t("home.experiencesBtn")}
          </Link>
        </div>
      </section>
    </div>;
}
export {
  Home as default
};

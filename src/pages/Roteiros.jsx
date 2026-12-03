import { Link } from "wouter";
import { useTranslation } from "react-i18next";

const FIXED_ITINERARY = {
  id: 1,
  title: "Orla Central: Praias e Cultura",
  description: "Dois dias explorando o melhor da orla central de Caraguatatuba: praias movimentadas, enseadas abrigadas, museus e mirantes com vista para a baía. Ideal para quem chega de São Paulo e quer conhecer a cidade a pé ou de carro.",
  coverPhoto: "/images/destino-tamandua.jpg",
  daysCount: 2,
  startDate: "2026-12-12",
  endDate: "2026-12-13",
  rating: 5,
  reviewsCount: 12,
  likesCount: 24,
  user: { fullName: "Caragua360" },
};

function Roteiros() {
  const { t } = useTranslation();
  return <div className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="page-head">
          <p className="eyebrow">Roteiro oficial</p>
          <h1>{t("itineraries.title")}</h1>
          <p>{t("itineraries.subtitle")}</p>
          <div style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
            <Link href="/roteiros/novo" className="btn btn--navy" style={{ padding: "10px 20px" }}>
              {t("itineraries.createBtn")}
            </Link>
          </div>
        </div>

        <div className="itinerary-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 20,
          marginTop: 28,
          justifyItems: "center",
        }}>
          <Link href="/roteiros/1" className="itinerary-card" style={{
            display: "block",
            width: "100%",
            maxWidth: 300,
            background: "var(--cream)",
            border: "1px solid rgba(10,38,71,0.12)",
            borderRadius: 18,
            overflow: "hidden",
            textDecoration: "none",
            color: "var(--navy)",
            transition: "transform 0.2s, border-color 0.2s",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}>
            <img src={FIXED_ITINERARY.coverPhoto} alt={FIXED_ITINERARY.title} loading="lazy" style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
            <div className="itinerary-body" style={{ padding: 16 }}>
              <span className="badge badge--blue" style={{
                display: "inline-block",
                background: "rgba(10,38,71,0.1)",
                color: "var(--navy)",
                border: "1px solid rgba(10,38,71,0.2)",
                padding: "3px 10px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                marginBottom: 10
              }}>
                {FIXED_ITINERARY.daysCount} {t("itineraries.days")}
              </span>
              <h3 style={{ color: "var(--navy-deep)", fontFamily: "var(--font-display)", fontSize: 20, margin: "0 0 8px 0", lineHeight: 1.2 }}>{FIXED_ITINERARY.title}</h3>
              <span className="itinerary-author" style={{ color: "var(--muted)", fontSize: 12, display: "block", marginBottom: 8 }}>
                {t("itineraries.author", { name: FIXED_ITINERARY.user.fullName })}
              </span>
              <p className="tile-summary" style={{ color: "var(--navy)", fontSize: 13, lineHeight: 1.5, margin: 0, WebkitLineClamp: 3, display: "-webkit-box", WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {FIXED_ITINERARY.description}
              </p>
              <div className="tile-footer" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(10,38,71,0.1)" }}>
                <span className="tile-kicker" style={{ color: "var(--yellow-strong)", fontWeight: 600, fontSize: 12 }}>★ {FIXED_ITINERARY.rating}</span>
                <span className="tile-kicker" style={{ color: "var(--navy)", fontWeight: 600, fontSize: 12 }}>♥ {FIXED_ITINERARY.likesCount}</span>
              </div>
              {FIXED_ITINERARY.startDate ? <span className="itinerary-author" style={{ color: "var(--muted)", fontSize: 11, display: "block", marginTop: 8 }}>
                  {t("itineraries.startDate", { date: FIXED_ITINERARY.startDate })}
                </span> : null}
            </div>
          </Link>
        </div>
      </div>
    </div>;
}

export {
  Roteiros as default
};

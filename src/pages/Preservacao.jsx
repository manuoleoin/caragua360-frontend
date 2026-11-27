import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Loader } from "@/components/ui-bits";
import { useTranslation } from "react-i18next";
function Preservacao() {
  const { t } = useTranslation();
  const [contents, setContents] = useState(null);
  useEffect(() => {
    api.get("/sustainability").then((result) => setContents(result.contents)).catch(() => setContents([]));
  }, []);
  return <div>
      <section className="preserve-hero">
        <img src="/images/preservacao-floresta.jpg" alt={t("preservation.title")} />
        <div className="preserve-content">
          <h1>{t("preservation.title")}</h1>
          <p className="subtitle">{t("preservation.subtitle")}</p>
          <div className="glass-box">
            {t("preservation.intro")}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container split">
          <div className="consequences-media">
            <img src="/images/preservacao-ave-lixo.jpg" alt="Ave em contato com resíduos plásticos em área urbana" />
          </div>
          <div>
            <p className="eyebrow">{t("preservation.consequencesEyebrow")}</p>
            <h2 style={{ fontSize: "clamp(40px, 4.6vw, 64px)", color: "var(--navy)", marginBottom: 20 }}>
              {t("preservation.consequences")}
            </h2>
            <p className="lead" style={{ color: "var(--muted)" }}>
              {t("preservation.consequencesText")}
            </p>
          </div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <p className="eyebrow" style={{ textAlign: "center" }}>
            {t("preservation.howToCareEyebrow")}
          </p>
          <h2 className="section-title section-title--center" style={{ color: "var(--cream)", marginBottom: 10 }}>
            {t("preservation.howToCare")}
          </h2>
          <p style={{ textAlign: "center", maxWidth: 720, margin: "0 auto", color: "rgba(246,240,225,0.75)" }}>
            {t("preservation.howToCareText")}
          </p>
          {!contents ? <Loader label="Carregando orientações…" /> : null}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 22, marginTop: 30 }}>
            {contents?.map((content) => <article key={content.id} style={{ background: "rgba(246,240,225,0.15)", border: "1px solid rgba(246,240,225,0.3)", borderRadius: 18, overflow: "hidden" }}>
                {content.imageUrl ? <img src={content.imageUrl} alt={content.title} style={{ width: "100%", height: 170, objectFit: "cover" }} /> : null}
                <div style={{ padding: "18px 20px 22px" }}>
                  <span className="badge badge--yellow">{content.category}</span>
                  <h3 style={{ fontSize: 28, margin: "12px 0 8px", color: "var(--cream)" }}>{content.title}</h3>
                  <p style={{ color: "rgba(246,240,225,0.9)", fontSize: 14.5 }}>{content.summary}</p>
                  <p style={{ color: "rgba(246,240,225,0.7)", fontSize: 13.5, marginBottom: 0 }}>{content.content}</p>
                </div>
              </article>)}
          </div>
        </div>
      </section>
    </div>;
}
export {
  Preservacao as default
};

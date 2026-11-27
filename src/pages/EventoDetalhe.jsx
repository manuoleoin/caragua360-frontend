import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { api, formatDate } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { Loader, PageLoader, ProtectedRoute } from "@/components/ui-bits";
function EventoContent({ id }) {
  const { t } = useTranslation();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    api.get(`/events/${id}`).then((result) => setEvent(result.event)).catch((err) => setError(err.message));
  }, [id]);
  if (error) {
    return <div className="container" style={{ padding: "70px 0" }}>
        <div className="form-error">{error}</div>
        <Link href="/eventos" className="btn btn--navy" style={{ marginTop: 16 }}>
          ← Voltar aos eventos
        </Link>
      </div>;
  }
  if (!event) return <Loader />;
  return <div className="detail-page">
      <div className="container">
        <Link href="/eventos" className="link-arrow" style={{ marginBottom: 26, display: "inline-flex" }}>
          ← Voltar aos eventos
        </Link>
        <div className="detail-top">
          <img className="detail-gallery-main" src={event.photos[0]?.url ?? "/images/evento-show.jpg"} alt={event.name} />
          <div>
            <p className="detail-kicker">{t("events.title")}</p>
            <h1 className="detail-title">{event.name}</h1>
            <div className="info-list">
              <div className="info-row"><strong>{t("events.date")}:</strong>
                {formatDate(event.startDate)}
                {event.endDate ? ` a ${formatDate(event.endDate)}` : ""}
              </div>
              <div className="info-row"><strong>{t("events.time")}:</strong> {event.time ?? "A confirmar"}</div>
              <div className="info-row"><strong>{t("events.place")}:</strong> {event.place}</div>
              {event.address ? <div className="info-row"><strong>{t("events.address")}:</strong> {event.address}</div> : null}
              <div className="info-row"><strong>{t("events.entry")}:</strong> {event.entryInfo ?? "Consulte a organização"}</div>
            </div>
            <p style={{ fontFamily: "var(--font-ui)", fontSize: 12, color: "rgba(246,240,225,0.6)" }}>
              {t("events.note")}
            </p>
          </div>
        </div>
        <section className="detail-section">
          <h2>{t("events.about")}</h2>
          <p style={{ whiteSpace: "pre-line" }}>{event.description}</p>
        </section>
      </div>
    </div>;
}
function EventoDetalhe() {
  const params = useParams();
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? <EventoContent id={id} /> : <PageLoader />;
}
export {
  EventoDetalhe as default
};

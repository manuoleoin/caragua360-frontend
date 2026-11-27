import { useEffect, useState } from "react";
import { Link } from "wouter";
import { api, formatDate } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/ui-bits";
import { useAuth } from "@/contexts/AuthContext";
function Eventos() {
  const { t } = useTranslation();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const canCreate = user?.role === "ADMIN" || user?.role === "RESIDENT";
  useEffect(() => {
    api.get("/events").then((result) => setEvents(result.events)).catch((err) => setError(err.message));
  }, []);
  return <div className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="page-head">
          <p className="eyebrow">Agenda cultural</p>
          <h1>{t("events.title")}</h1>
          <p>{t("events.subtitle")}</p>
          {canCreate ? <div className="form-actions" style={{ justifyContent: "center", marginTop: 18 }}>
              <Link href="/eventos/novo" className="btn btn--navy">
                Cadastrar Evento
              </Link>
            </div> : null}
        </div>

        {error ? <div className="form-error">{error}</div> : null}
        {!events && !error ? <Loader label={t("ui.loading")} /> : null}

        {events && <div className="events-grid">
            {events.map((event) => <Link key={event.id} href={`/eventos/${event.id}`} className="event-card">
                {event.photo ?? event.photos?.[0]?.url ? <img src={event.photo ?? event.photos?.[0]?.url} alt={event.name} loading="lazy" /> : null}
                <div className="event-body">
                  <span className="event-name">{event.name}</span>
                  <span className="event-meta">
                    <strong>{formatDate(event.startDate)}</strong>
                    {event.endDate ? ` \u2014 ${formatDate(event.endDate)}` : ""}
                  </span>
                  <span className="event-meta">{event.time ?? "Horário a confirmar"}</span>
                  <span className="event-meta">{event.place}</span>
                </div>
              </Link>)}
          </div>}

        {events && events.length === 0 ? <div className="empty-state">Nenhum evento cadastrado no momento.</div> : null}
      </div>
    </div>;
}
export {
  Eventos as default
};

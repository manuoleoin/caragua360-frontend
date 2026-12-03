import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";
import { api, formatDate } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, Loader, Stars } from "@/components/ui-bits";
import { ReviewSection } from "@/components/ReviewSection";

const FIXED_ITINERARY_DETAIL = {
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
  user: { fullName: "Caragua360", photoUrl: null },
  days: [
    {
      id: 1,
      dayNumber: 1,
      notes: "Comece cedo para aproveitar o dia com calma na orla.",
      places: [
        {
          id: 1,
          placeName: "Praia de Martim de Sá",
          local: { id: 1, slug: "martin-de-sa", name: "Martim de Sá", category: "PRAIA" },
          photos: [{ id: 1, url: "/images/praia-martim-de-sa.jpg" }],
          visitDate: "2026-12-12",
          visitTime: "09:00",
          visitDuration: "3 horas",
          rating: 5,
          comments: "Praia movimentada com ótima estrutura de quiosques e calçadão. Perfeito para caminhar pela manhã e almoçar nos quiosques da orla.",
          knewPlace: false,
        },
        {
          id: 2,
          placeName: "Prainha",
          local: { id: 2, slug: "prainha", name: "Prainha", category: "PRAIA" },
          photos: [{ id: 2, url: "/images/praia-prainha.jpg" }],
          visitDate: "2026-12-12",
          visitTime: "14:00",
          visitDuration: "2 horas",
          rating: 4,
          comments: "Enseada abrigada por costões rochosos, ótima para ir com crianças.",
          knewPlace: false,
        },
        {
          id: 3,
          placeName: "MACC — Museu de Arte e Cultura de Caraguatatuba",
          local: { id: 3, slug: "macc", name: "MACC", category: "PONTO" },
          photos: [{ id: 3, url: "/images/ponto-macc.jpg" }],
          visitDate: "2026-12-12",
          visitTime: "16:30",
          visitDuration: "1 hora 30 min",
          rating: 5,
          comments: "Exposições gratuitas sobre a cultura caiçara e história local. Localizado no Polo Cultural Profª Adaly Coelho Passos.",
          knewPlace: false,
        },
      ],
    },
    {
      id: 2,
      dayNumber: 2,
      notes: "Subida ao mirante no fim da tarde para ver o pôr do sol sobre a baía.",
      places: [
        {
          id: 4,
          placeName: "Morro Santo Antônio",
          local: { id: 4, slug: "morro-santo-antonio", name: "Morro Santo Antônio", category: "PONTO" },
          photos: [{ id: 4, url: "/images/ponto-morro-santo-antonio.jpg" }],
          visitDate: "2026-12-13",
          visitTime: "09:00",
          visitDuration: "2 horas",
          rating: 5,
          comments: "Mirante a 325 m de altitude com vista panorâmica da cidade, orla e Serra do Mar. Rampa de voo livre e estátua do padroeiro.",
          knewPlace: false,
        },
        {
          id: 5,
          placeName: "Camaroeiro",
          local: { id: 5, slug: "camaroeiro", name: "Camaroeiro", category: "PONTO" },
          photos: [{ id: 5, url: "/images/ponto-camaroeiro.jpg" }],
          visitDate: "2026-12-13",
          visitTime: "14:00",
          visitDuration: "1 hora 30 min",
          rating: 4,
          comments: "Complexo de mirantes com praça e arquibancada. Ótimo para fotos rápidas da orla e do Centro.",
          knewPlace: false,
        },
        {
          id: 6,
          placeName: "Parque Trombini",
          local: { id: 6, slug: "parque-trombini", name: "Parque Trombini", category: "PONTO" },
          photos: [{ id: 6, url: "/images/ponto-parque-trombini.jpg" }],
          visitDate: "2026-12-13",
          visitTime: "17:00",
          visitDuration: "2 horas",
          rating: 4,
          comments: "Parque de diversões tradicional com mais de 50 brinquedos. Programa noturno ideal para encerrar o roteiro em família.",
          knewPlace: false,
        },
      ],
    },
  ],
  reviews: [],
  likedByMe: false,
};

function StarRating({ rating, size = 16, filledColor = "var(--navy)", emptyColor = "rgba(10,38,71,0.2)" }) {
  return (
    <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map((v) => (
        <span key={v} style={{ color: v <= rating ? filledColor : emptyColor, fontSize: size }}>
          ★
        </span>
      ))}
    </div>
  );
}

function RoteiroDetalhe() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);
  const { user } = useAuth();
  const [itinerary, setItinerary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id === 1) {
      setItinerary(FIXED_ITINERARY_DETAIL);
      return;
    }
    api.get(`/itineraries/${id}`)
      .then((result) => setItinerary(result.itinerary))
      .catch((err) => setError(err instanceof Error ? err.message : "Roteiro não encontrado."));
  }, [id]);

  async function toggleLike() {
    if (!user) {
      toast.info("Faça login para curtir o roteiro.");
      return;
    }
    try {
      await api.post(`/itineraries/${id}/like`);
      toast.success("Roteiro curtido.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível curtir.");
    }
  }

  async function addFavorite() {
    if (!itinerary) return;
    try {
      await api.post("/favorites", { itineraryId: itinerary.id });
      toast.success("Roteiro salvo nos favoritos.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível favoritar.");
    }
  }

  if (error) {
    return <div className="container" style={{ padding: "70px 0" }}>
        <div className="form-error">{error}</div>
        <Link href="/roteiros" className="btn btn--navy" style={{ marginTop: 16 }}>
          ← {t("itinerary.back")}
        </Link>
      </div>;
  }
  if (!itinerary) return <Loader />;
  const placesCount = itinerary.days.reduce((total, day) => total + day.places.length, 0);
  return <div className="section section--navy" style={{ color: "var(--cream)", minHeight: "100vh" }}>
      <section className="banner" style={{ minHeight: 380, position: "relative", overflow: "hidden" }}>
        <img src={itinerary.coverPhoto ?? itinerary.coverPhotoUrl ?? "/images/destino-tamandua.jpg"} alt={itinerary.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(7,29,55,0.35), rgba(7,29,55,0.75))" }} />
        <div className="banner-content" style={{ maxWidth: 1e3, position: "relative", zIndex: 2, padding: "40px 20px" }}>
          <p className="eyebrow" style={{ color: "rgba(246,240,225,0.7)", fontWeight: 600, fontSize: 13, marginBottom: 10 }}>{t("itinerary.day", { n: itinerary.daysCount })}</p>
          <h2 style={{ fontSize: "clamp(44px, 7vw, 92px)", marginBottom: 16, color: "var(--cream)", fontFamily: "var(--font-serif)" }}>{itinerary.title}</h2>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
            <Avatar name={itinerary.user.fullName} photo={itinerary.user.photoUrl} size={38} />
            <span style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--cream)", fontWeight: 600 }}>por {itinerary.user.fullName}</span>
            <StarRating rating={itinerary.rating} size={20} filledColor="var(--cream)" emptyColor="rgba(246,240,225,0.5)" />
          </div>
        </div>
      </section>

      <section className="section section--cream" style={{ paddingTop: 54, color: "var(--navy)" }}>
        <div className="container">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 30 }}>
            <Link href="/roteiros" className="btn btn--ghost btn--sm" style={{ color: "var(--navy)", borderColor: "rgba(10,38,71,0.4)" }}>
              ← {t("itinerary.back")}
            </Link>
            {user && <button type="button" className="btn btn--ghost btn--sm" onClick={toggleLike} style={{ color: "var(--navy)", borderColor: "rgba(10,38,71,0.4)" }}>
                ♥ {itinerary.likedByMe ? t("itinerary.liked") : t("itinerary.like")} ({itinerary.likesCount})
              </button>}
            {user && <button type="button" className="btn btn--ghost btn--sm" onClick={addFavorite} style={{ color: "var(--navy)", borderColor: "rgba(10,38,71,0.4)" }}>
                {t("itinerary.favorite")}
              </button>}
            {(user?.id === itinerary.userId || user?.role === "ADMIN") && <Link href={`/roteiros/${itinerary.id}/editar`} className="btn btn--navy btn--sm">
                {t("itinerary.edit")}
              </Link>}
          </div>

          {/* Informações gerais do roteiro */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 34 }}>
            <div>
              <h2 className="section-title" style={{ color: "var(--navy-deep)", fontFamily: "var(--font-display)", fontSize: 34, marginBottom: 14 }}>
                {t("itinerary.about")}
              </h2>
              <p className="lead" style={{ color: "var(--navy)", whiteSpace: "pre-line", fontSize: 16, lineHeight: 1.8 }}>
                {itinerary.description}
              </p>
            </div>
            <div className="builder-card" style={{ background: "rgba(10,38,71,0.04)", border: "1px solid rgba(10,38,71,0.1)", borderRadius: 18, padding: 22, marginBottom: 0 }}>
              <h2 style={{ fontSize: 24, color: "var(--navy-deep)", fontFamily: "var(--font-display)", margin: "0 0 14px 0" }}>{t("itinerary.duration")}</h2>
              <div className="info-list" style={{ borderTop: 0 }}>
                <div className="info-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", color: "var(--navy)", fontSize: 15 }}>
                  <strong>{t("itinerary.duration")}:</strong> <span>{itinerary.daysCount} dia(s)</span>
                </div>
                <div className="info-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", color: "var(--navy)", fontSize: 15 }}>
                  <strong>{t("itinerary.locations")}:</strong> <span>{placesCount} paradas</span>
                </div>
                <div className="info-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", color: "var(--navy)", fontSize: 15 }}>
                  <strong>{t("itinerary.start")}:</strong> <span>{formatDate(itinerary.startDate)}</span>
                </div>
                <div className="info-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", color: "var(--navy)", fontSize: 15 }}>
                  <strong>{t("itinerary.end")}:</strong> <span>{formatDate(itinerary.endDate)}</span>
                </div>
                <div className="info-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", color: "var(--navy)", fontSize: 15 }}>
                  <strong>{t("itinerary.reviews")}:</strong> <span>{itinerary.reviewsCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dias e locais */}
          {itinerary.days.map((day) => <div key={day.id} className="builder-card" style={{ background: "var(--cream)", border: "1px solid rgba(10,38,71,0.1)", borderRadius: 22, marginTop: 28, overflow: "hidden" }}>
              <div className="day-head" style={{ background: "var(--navy-deep)", color: "var(--cream)", padding: "18px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, justifyContent: "space-between" }}>
                  <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 24, color: "var(--cream)" }}>Dia {day.dayNumber}</h3>
                  <span style={{ background: "rgba(246,240,225,0.25)", color: "var(--yellow)", border: "1px solid rgba(246,240,225,0.35)", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, marginLeft: 12 }}>
                    {day.places.length} {t("itinerary.stops")}
                  </span>
                </div>
              </div>
              {day.notes ? <div style={{ padding: "14px 22px 0 22px" }}>
                  <p style={{ color: "var(--navy)", fontStyle: "italic", fontSize: 14, margin: "0 0 16px 0" }}>{day.notes}</p>
                </div> : null}
              <div style={{ padding: "0 22px 22px 22px", display: "grid", gap: 18 }}>
                {day.places.map((place) => <article key={place.id} className="place-card" style={{ border: "1px solid rgba(10,38,71,0.1)", borderRadius: 16, overflow: "hidden", background: "var(--cream-soft)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 16, alignItems: "start" }}>
                      {place.photos?.[0] ? <img src={place.photos[0].url} alt={place.placeName} style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} /> : null}
                      <div style={{ padding: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                          <h4 style={{ fontFamily: "var(--font-display)", fontSize: 24, color: "var(--navy-deep)", textTransform: "uppercase", letterSpacing: "0.02em", margin: 0 }}>{place.placeName}</h4>
                          {place.rating ? <StarRating rating={place.rating} size={15} /> : null}
                        </div>
                        {place.local ? <div style={{ marginBottom: 10 }}>
                            <Link href={`/destino/${place.local.id}`} className="auth-link" style={{ color: "var(--navy)", textDecoration: "underline", fontSize: 13, fontWeight: 600 }}>
                              Ver destino →
                            </Link>
                          </div> : null}
                        <div style={{ marginBottom: 10, fontSize: 13, color: "var(--muted)", display: "flex", gap: 8, flexWrap: "wrap" }}>
                          {place.visitDate && <span>📅 {formatDate(place.visitDate)}</span>}
                          {place.visitTime && <span>🕐 {place.visitTime}</span>}
                          {place.visitDuration && <span>⏱️ {place.visitDuration}</span>}
                        </div>
                        {place.comments ? <p style={{ color: "var(--navy)", fontSize: 14, lineHeight: 1.6, margin: "10px 0 0 0" }}>{place.comments}</p> : null}
                        {place.knewPlace === true ? <span style={{ display: "inline-block", marginTop: 10, padding: "4px 10px", background: "rgba(10,38,71,0.1)", color: "var(--navy)", borderRadius: 20, fontSize: 11.5, fontWeight: 600 }}>Já conhecia</span> : null}
                      </div>
                    </div>
                    {place.photos.length > 1 ? <div style={{ gridColumn: 2, display: "flex", gap: 8, padding: "0 16px 16px 16px" }}>
                        {place.photos.slice(1).map((photo) => <div key={photo.id ?? photo.url} style={{ width: 60, height: 60, borderRadius: 10, overflow: "hidden" }}>
                            <img src={photo.url} alt={place.placeName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                          </div>)}
                      </div> : null}
                  </article>)}
              </div>
            </div>)}

          <div className="builder-card" style={{ background: "var(--cream)", border: "1px solid rgba(10,38,71,0.1)", borderRadius: 22, marginTop: 30, padding: 26 }}>
            <h2 style={{ fontSize: 26, color: "var(--navy-deep)", fontFamily: "var(--font-display)", margin: "0 0 16px 0" }}>{t("itinerary.reviewsSection")}</h2>
            <ReviewSection target={{ itineraryId: itinerary.id }} reviews={itinerary.reviews} onChanged={() => {}} />
          </div>
        </div>
      </section>
    </div>;
}

export {
  RoteiroDetalhe as default
};

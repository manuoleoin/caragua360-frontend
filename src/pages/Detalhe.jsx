import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { Loader, PageLoader, ProtectedRoute } from "@/components/ui-bits";
function DetalheContent({ tipo, id }) {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [favoriteId, setFavoriteId] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const endpoint = tipo === "hospedagem" ? "accommodations" : tipo === "restaurante" ? "restaurants" : "activities";
  const key = tipo === "hospedagem" ? "accommodation" : tipo === "restaurante" ? "restaurant" : "activity";
  async function load() {
    try {
      const result = await api.get(`/${endpoint}/${id}`);
      setData(result[key]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conteúdo não encontrado.");
    }
  }
  useEffect(() => {
    void load();
  }, [endpoint, id]);
  async function toggleFavorite() {
    if (!data || tipo === "atividade") return;
    const payload = tipo === "hospedagem" ? { accommodationId: data.id } : { restaurantId: data.id };
    const isFavorite2 = data.isFavorite;
    try {
      if (favoriteId) {
        await api.delete(`/favorites/${favoriteId}`);
        setFavoriteId(null);
      } else if (isFavorite2) {
        const result = await api.get("/favorites");
        const found = result.favorites.find(
          (favorite) => tipo === "hospedagem" ? favorite.accommodation?.id === data.id : favorite.restaurant?.id === data.id
        );
        if (found) await api.delete(`/favorites/${found.id}`);
      } else {
        const result = await api.post("/favorites", payload);
        setFavoriteId(result.favorite.id);
      }
      toast.success("Favoritos atualizados.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar o favorito.");
    }
  }
  if (error) {
    return <div className="container" style={{ padding: "70px 0" }}>
        <div className="form-error">{error}</div>
        <Link href="/explore" className="btn btn--navy" style={{ marginTop: 16 }}>
          ← Voltar ao Explore
        </Link>
      </div>;
  }
  if (!data) return <Loader />;
  const photos = data.photos.length > 0 ? data.photos : [{ url: "/images/destino-tamandua.jpg" }];
  const isFavorite = Boolean(data.isFavorite) || Boolean(favoriteId);
  return <div className="detail-page">
      <div className="container">
        <Link href="/explore" className="link-arrow" style={{ marginBottom: 26, display: "inline-flex" }}>
          ← Voltar ao Explore
        </Link>
        <div className="detail-top">
          <div>
            <img className="detail-gallery-main" src={photos[Math.min(photoIndex, photos.length - 1)].url} alt={data.name} />
            {photos.length > 1 ? <div className="detail-thumbs">
                {photos.map((photo, index) => <button key={photo.id ?? photo.url} type="button" className={index === photoIndex ? "is-active" : ""} onClick={() => setPhotoIndex(index)}>
                    <img src={photo.url} alt={`${data.name} — foto ${index + 1}`} />
                  </button>)}
              </div> : null}
          </div>
          <div>
            <p className="detail-kicker">
              {tipo === "hospedagem" ? t("detail.category.accommodation") : tipo === "restaurante" ? t("detail.category.restaurant") : t("detail.category.activity")} ·{" "}
              {data.neighborhood ?? "Caraguatatuba"}
            </p>
            <h1 className="detail-title">{data.name}</h1>
            <div className="info-list">
              {tipo === "hospedagem" && data.address ? <div className="info-row"><strong>{t("detail.address")}:</strong> {data.address}</div> : null}
              {tipo === "hospedagem" && data.amenities?.length ? <div className="info-row"><strong>{t("detail.amenities")}:</strong> {data.amenities?.join(" · ")}</div> : null}
              {tipo === "hospedagem" && data.contactPhone ? <div className="info-row"><strong>{t("detail.contact")}:</strong> {data.contactPhone}</div> : null}
              {tipo === "restaurante" && data.address ? <div className="info-row"><strong>{t("detail.address")}:</strong> {data.address}</div> : null}
              {tipo === "restaurante" && data.cuisine ? <div className="info-row"><strong>{t("detail.cuisine")}:</strong> {data.cuisine}</div> : null}
              {tipo === "restaurante" && data.openingHours ? <div className="info-row"><strong>{t("detail.schedule")}:</strong>
                {Object.entries(data.openingHours ?? {}).map(([day, hours]) => <span key={day} style={{ display: "block", marginLeft: "103px" }}>
                    {day}: {hours}
                  </span>)}
              </div> : null}
              {tipo === "restaurante" && data.contact ? <div className="info-row"><strong>{t("detail.contact")}:</strong> {data.contact}</div> : null}
              {tipo === "atividade" && data.location ? <div className="info-row"><strong>{t("detail.location")}:</strong> {data.location}</div> : null}
              {tipo === "atividade" && data.schedule ? <div className="info-row"><strong>{t("detail.schedule")}:</strong> {data.schedule}</div> : null}
              {tipo === "atividade" && data.priceInfo ? <div className="info-row"><strong>{t("detail.prices")}:</strong> {data.priceInfo}</div> : null}
              {tipo === "atividade" && data.contact ? <div className="info-row"><strong>{t("detail.contact")}:</strong> {data.contact}</div> : null}
              {data.priceRange ? <div className="info-row"><strong>{t("detail.priceRange")}:</strong> {data.priceRange}</div> : null}
            </div>
            {tipo !== "atividade" ? <div className="detail-actions">
                <button type="button" className={`favorite-btn ${isFavorite ? "is-active" : ""}`} onClick={toggleFavorite}>
                  ♥ {isFavorite ? t("detail.addedFavorite") : t("detail.addFavorite")}
                </button>
              </div> : null}
          </div>
        </div>

        <section className="detail-section">
          <h2>{t("detail.about")}</h2>
          <p style={{ whiteSpace: "pre-line" }}>{data.description}</p>
        </section>

        {data.photos.length > 1 ? <section className="detail-section">
            <h2>{t("detail.photos")}</h2>
            <div className="photo-grid">
              {data.photos.map((photo) => <img key={photo.id ?? photo.url} src={photo.url} alt={data.name} loading="lazy" />)}
            </div>
          </section> : null}
      </div>
    </div>;
}
function Detalhe() {
  const params = useParams();
  const tipo = params.tipo;
  const id = Number(params.id);
  const valid = ["hospedagem", "restaurante", "atividade"].includes(tipo) && Number.isInteger(id);
  return <ProtectedRoute>
      {valid ? <DetalheContent tipo={tipo} id={id} /> : <PageLoader />}
    </ProtectedRoute>;
}
export {
  Detalhe as default
};

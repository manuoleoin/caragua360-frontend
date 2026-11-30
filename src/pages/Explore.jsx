import { useEffect, useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import { api } from "@/lib/api";
import { Loader, Stars } from "@/components/ui-bits";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

const CATEGORY_CARDS = [
  { key: "praias", label: "explore.beaches", image: "/images/cat-praias.jpg", description: "8 praias da orla central ao norte" },
  { key: "pontos", label: "explore.points", image: "/images/cat-pontos.jpg", description: "Mirantes, museus e parques" },
  { key: "atividades", label: "explore.activities", image: "/images/cat-atividades.jpg", description: "Passeios, esportes e trilhas" },
  { key: "restaurantes", label: "explore.eat", image: "/images/cat-comer.jpg", description: "Frutos do mar e cozinha local" },
  { key: "hospedagens", label: "explore.stay", image: "/images/cat-hospedagem.jpg", description: "Hotéis e pousadas" }
];
function Tile({ image, kicker, title, meta, summary, href, rating }) {
  return <Link href={href} className="tile">
      <div className="tile-media">
        {image ? <img src={image} alt={title} loading="lazy" /> : null}
      </div>
      <div className="tile-body">
        <span className="tile-kicker">{kicker}</span>
        <span className="tile-title">{title}</span>
        {meta ? <span className="tile-meta">{meta}</span> : null}
        {summary ? <span className="tile-summary">{summary}</span> : null}
        <div className="tile-footer">
          {rating ? <Stars value={rating} /> : <span className="tile-meta">Ver detalhes</span>}
          <span className="tile-kicker">Abrir →</span>
        </div>
      </div>
    </Link>;
}
function Explore() {
  const { t } = useTranslation();
  const search = useSearch();
  const [data, setData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [accommodations, setAccommodations] = useState([]);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const { user } = useAuth();
  const canCreate = user?.role === "ADMIN" || user?.role === "RESIDENT";
  const category = useMemo(() => new URLSearchParams(search).get("categoria"), [search]);
  useEffect(() => {
    Promise.all([
      api.get("/locals"),
      api.get("/activities"),
      api.get("/restaurants"),
      api.get("/accommodations"),
    ])
      .then(([localsRes, activitiesRes, restaurantsRes, accommodationsRes]) => {
        setData(localsRes.locals);
        setActivities(activitiesRes.activities);
        setRestaurants(restaurantsRes.restaurants);
        setAccommodations(accommodationsRes.accommodations);
      })
      .catch((err) => setError(err.message));
  }, []);
  useEffect(() => {
    if (!category || !data) return;
    const element = document.getElementById(category);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [category, data]);
  if (error) return <div className="container" style={{ padding: "60px 0" }}><div className="form-error">{error}</div></div>;
  if (!data) return <Loader label={t("ui.loading")} />;
  const beaches = data.filter((local) => local.category === "PRAIA");
  const points = data.filter((local) => local.category === "PONTO");
  const trails = data.filter((local) => local.category === "TRILHA" || local.category === "CACHOEIRA");
  return <div className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="page-head">
          <p className="eyebrow">Explore Caraguatatuba</p>
          <h1>{t("explore.title")}</h1>
          <p>{t("explore.subtitle")}</p>
          {canCreate ? <div className="form-actions" style={{ justifyContent: "center", marginTop: 18 }}>
              <Link href="/explore/novo" className="btn btn--navy">
                {t("explore.createBtn")}
              </Link>
            </div> : null}
        </div>

        <div className="category-grid">
          {CATEGORY_CARDS.map((card) => <a key={card.key} href={`#${card.key}`} className="category-card">
              <img src={card.image} alt={card.label} loading="lazy" />
              <span>{t(card.label)}</span>
            </a>)}
        </div>

        <section className="explore-section" id="praias">
          <div className="explore-section__head">
            <div>
              <p className="eyebrow">Mar e areia</p>
              <h2>{t("explore.beachesTitle")}</h2>
            </div>
            <p>{beaches.length} {t("explore.beachesCount")}</p>
          </div>
          <div className="card-grid">
            {beaches.map((beach) => <Tile
    key={beach.id}
    image={beach.photo}
    kicker={beach.neighborhood ?? "Caraguatatuba"}
    title={beach.name}
    meta={beach.sea}
    summary={beach.summary}
    rating={beach.rating}
    href={`/destino/${beach.id}`}
  />)}
          </div>
        </section>

        <section className="explore-section" id="pontos">
          <div className="explore-section__head">
            <div>
              <p className="eyebrow">Cultura e paisagem</p>
              <h2>{t("explore.pointsTitle")}</h2>
            </div>
            <p>{points.length} {t("explore.pointsCount")}</p>
          </div>
          <div className="card-grid">
            {points.map((point) => <Tile
    key={point.id}
    image={point.photo}
    kicker={point.neighborhood ?? "Caraguatatuba"}
    title={point.name}
    meta={point.profile}
    summary={point.summary}
    rating={point.rating}
    href={`/destino/${point.id}`}
  />)}
          </div>
        </section>

        <section className="explore-section" id="atividades">
          <div className="explore-section__head">
            <div>
              <p className="eyebrow">Mar, vento e mata</p>
              <h2>{t("explore.activitiesTitle")}</h2>
            </div>
            <p>{activities.length} {t("explore.activitiesCount")}</p>
          </div>
          <div className="card-grid">
            {activities.map((activity) => <Tile
    key={activity.id}
    image={activity.photo}
    kicker={activity.schedule ?? "Consulte horários"}
    title={activity.name}
    meta={activity.location}
    summary={activity.summary}
    href={`/detalhe/atividade/${activity.id}`}
  />)}
          </div>
        </section>

        <section className="explore-section" id="restaurantes">
          <div className="explore-section__head">
            <div>
              <p className="eyebrow">Sabores do litoral</p>
              <h2>{t("explore.eatTitle")}</h2>
            </div>
            <p>{restaurants.length} {t("explore.eatCount")}</p>
          </div>
          <div className="card-grid">
            {restaurants.map((restaurant) => <Tile
    key={restaurant.id}
    image={restaurant.photo}
    kicker={restaurant.cuisine ?? "Restaurante"}
    title={restaurant.name}
    meta={[restaurant.neighborhood, restaurant.priceRange].filter(Boolean).join(" · ")}
    summary={restaurant.summary}
    href={`/detalhe/restaurante/${restaurant.id}`}
  />)}
          </div>
        </section>

        <section className="explore-section" id="hospedagens">
          <div className="explore-section__head">
            <div>
              <p className="eyebrow">Onde ficar</p>
              <h2>{t("explore.stayTitle")}</h2>
            </div>
            <p>{accommodations.length} {t("explore.stayCount")}</p>
          </div>
          <div className="card-grid">
            {accommodations.map((accommodation) => <Tile
    key={accommodation.id}
    image={accommodation.photo}
    kicker={accommodation.category}
    title={accommodation.name}
    meta={[accommodation.neighborhood, accommodation.priceRange].filter(Boolean).join(" · ")}
    summary={accommodation.summary}
    href={`/detalhe/hospedagem/${accommodation.id}`}
  />)}
          </div>
        </section>

      </div>
    </div>;
}
export {
  Explore as default
};

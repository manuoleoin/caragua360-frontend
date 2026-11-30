import { useTranslation } from "react-i18next";

const BrazilFlag = () => (
  <svg viewBox="0 0 720 504" role="img" aria-label="Bandeira do Brasil">
    <rect width="720" height="504" fill="#009c3b" />
    <polygon points="360,42 690,252 360,462 30,252" fill="#ffdf00" />
    <circle cx="360" cy="252" r="126" fill="#002776" />
    <path d="M238 222c70-30 175-26 244 18" stroke="#fff" strokeWidth="18" fill="none" />
  </svg>
);

const UKFlag = () => (
  <img src="/images/bandeira-ing.webp" alt="Bandeira do Reino Unido" role="img" aria-label="Bandeira do Reino Unido" width={34} height={24} />
);

function LanguageToggle() {
  const { i18n } = useTranslation();

  return (
    <button
      type="button"
      className="flag-toggle"
      onClick={() => {
        i18n.changeLanguage(i18n.language === "pt" ? "en" : "pt");
      }}
      aria-label="Trocar idioma"
      title={i18n.language === "pt" ? "Mudar para inglês" : "Switch to Portuguese"}
    >
      {i18n.language === "pt" ? <BrazilFlag /> : <UKFlag />}
    </button>
  );
}

export { LanguageToggle as default };

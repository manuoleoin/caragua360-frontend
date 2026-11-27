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
  <svg viewBox="0 0 720 504" role="img" aria-label="Bandeira do Reino Unido">
    <rect width="720" height="504" fill="#00247d" />
    <path d="M360 0v504M0 252h720" stroke="#fff" strokeWidth="60" fill="none" />
    <path
      d="M0 0h720v504H0zM720 0L0 504M0 0L720 504"
      stroke="#cf142b"
      strokeWidth="60"
      fill="none"
    />
    <path d="M360 0v504M0 252h720" stroke="#cf142b" strokeWidth="30" fill="none" />
  </svg>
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

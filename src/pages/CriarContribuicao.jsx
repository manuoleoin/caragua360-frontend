import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ProtectedRoute } from "@/components/ui-bits";
import { useAuth } from "@/contexts/AuthContext";

const CAN_CREATE = ["ADMIN", "RESIDENT"];

/**
 * Cada tipo aponta para o endpoint do backend, a âncora da seção no /explore,
 * a rota de detalhe e os campos específicos do formulário.
 */
const TYPES = {
  atividade: {
    label: "Atividades",
    endpoint: "/activities",
    resultKey: "activity",
    anchor: "atividades",
    detail: "atividade",
    fields: [
      { name: "location", label: "Local", placeholder: "Ex.: Praia do Massaguaçu", max: 255 },
      { name: "schedule", label: "Horários", placeholder: "Ex.: Diariamente, 8h às 17h", max: 255 },
      { name: "priceInfo", label: "Preço", placeholder: "Ex.: A partir de R$ 80", max: 160 },
      { name: "contact", label: "Contato", placeholder: "Telefone, WhatsApp ou Instagram", max: 160 }
    ]
  },
  restaurante: {
    label: "Onde comer",
    endpoint: "/restaurants",
    resultKey: "restaurant",
    anchor: "restaurantes",
    detail: "restaurante",
    fields: [
      { name: "cuisine", label: "Tipo de cozinha", placeholder: "Ex.: Frutos do mar", max: 120 },
      { name: "priceRange", label: "Faixa de preço", placeholder: "Ex.: $$", max: 80 },
      { name: "address", label: "Endereço", max: 255, span: true },
      { name: "contact", label: "Contato", placeholder: "Telefone, WhatsApp ou Instagram", max: 160 }
    ]
  },
  hospedagem: {
    label: "Hospedagem",
    endpoint: "/accommodations",
    resultKey: "accommodation",
    anchor: "hospedagens",
    detail: "hospedagem",
    fields: [
      { name: "category", label: "Categoria", type: "select", options: ["Pousada", "Hotel"] },
      { name: "priceRange", label: "Faixa de preço", placeholder: "Ex.: R$ 250 a R$ 400 / diária", max: 80 },
      { name: "address", label: "Endereço", max: 255, span: true },
      { name: "contactPhone", label: "Telefone", max: 60 },
      { name: "contactEmail", label: "E-mail", type: "email", max: 191 },
      { name: "website", label: "Site", placeholder: "https://", max: 255 },
      { name: "amenities", label: "Comodidades", placeholder: "Separe por vírgula: Wi-Fi, Piscina, Café da manhã", max: 800, span: true }
    ]
  }
};

const emptyForm = () => ({
  name: "",
  description: "",
  neighborhood: "",
  location: "",
  schedule: "",
  priceInfo: "",
  contact: "",
  cuisine: "",
  priceRange: "",
  address: "",
  category: "Pousada",
  contactPhone: "",
  contactEmail: "",
  website: "",
  amenities: ""
});

function ContributionForm() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const isAdmin = user.role === "ADMIN";
  const [type, setType] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const config = TYPES[type];
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function uploadPhoto(file) {
    try {
      const result = await api.upload("/uploads", file, "explore");
      setPhotos((current) => [...current, result.url]);
      toast.success("Foto adicionada.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "N\xE3o foi poss\xEDvel enviar a foto.");
    }
  }

  function payload() {
    const body = {
      name: form.name,
      description: form.description,
      neighborhood: form.neighborhood || null,
      photos
    };
    for (const field of config.fields) {
      const value = form[field.name].trim();
      if (field.name === "amenities") {
        const list = value.split(",").map((item) => item.trim()).filter(Boolean);
        body.amenities = list.length > 0 ? list : null;
      } else {
        body[field.name] = value || null;
      }
    }
    return body;
  }

  async function submit(e) {
    e.preventDefault();
    if (!config) {
      setError("Escolha o tipo de cadastro.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const result = await api.post(config.endpoint, payload());
      const item = result[config.resultKey];
      if (isAdmin) {
        toast.success("Cadastro publicado.");
        navigate(`/detalhe/${config.detail}/${item.id}`);
      } else {
        toast.success("Cadastro enviado para an\xE1lise. Ele aparecer\xE1 no site ap\xF3s aprova\xE7\xE3o.");
        navigate(`/explore?categoria=${config.anchor}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "N\xE3o foi poss\xEDvel concluir o cadastro.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="section" style={{ paddingTop: 0 }}>
      <div className="container narrow" style={{ maxWidth: 980 }}>
        <div className="page-head">
          <p className="eyebrow">Explore Caraguatatuba</p>
          <h1>NOVO CADASTRO</h1>
          <p>
            {isAdmin ? "Como administrador, o cadastro ser\xE1 publicado imediatamente no site." : "Ao enviar, a equipe do Caragua360 analisa o cadastro antes de publicar no site."}
          </p>
        </div>

        <form onSubmit={submit}>
          <div className="builder-card">
            <h2>O que você quer cadastrar?</h2>
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="type">Tipo de cadastro</label>
                <select id="type" className="select" value={type} onChange={(e) => setType(e.target.value)} required>
                  <option value="" disabled>
                    Selecione…
                  </option>
                  {Object.entries(TYPES).map(([key, item]) => <option key={key} value={key}>
                      {item.label}
                    </option>)}
                </select>
              </div>
            </div>
          </div>

          {config ? <div className="builder-card" style={{ marginTop: 18 }}>
              <h2>Informações · {config.label}</h2>
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="name">Nome</label>
                  <input id="name" className="input" value={form.name} onChange={set("name")} required minLength={2} maxLength={160} />
                </div>
                <div className="field">
                  <label htmlFor="neighborhood">Bairro</label>
                  <input id="neighborhood" className="input" placeholder="Ex.: Centro" value={form.neighborhood} onChange={set("neighborhood")} maxLength={120} />
                </div>
                {config.fields.map((field) => <div key={field.name} className={`field${field.span ? " span-2" : ""}`}>
                    <label htmlFor={field.name}>{field.label}</label>
                    {field.type === "select" ? <select id={field.name} className="select" value={form[field.name]} onChange={set(field.name)}>
                        {field.options.map((option) => <option key={option} value={option}>
                            {option}
                          </option>)}
                      </select> : <input
    id={field.name}
    type={field.type ?? "text"}
    className="input"
    placeholder={field.placeholder}
    value={form[field.name]}
    onChange={set(field.name)}
    maxLength={field.max}
  />}
                  </div>)}
                <div className="field span-2">
                  <label htmlFor="description">Descrição</label>
                  <textarea id="description" className="textarea" value={form.description} onChange={set("description")} required minLength={10} maxLength={5000} />
                </div>
              </div>

              <div className="place-footer" style={{ marginTop: 18 }}>
                <div>
                  <label className="btn btn--ghost btn--sm file-button">
                    + Adicionar foto
                    <input
    type="file"
    accept="image/*"
    disabled={photos.length >= 10}
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (file) void uploadPhoto(file);
      e.target.value = "";
    }}
  />
                  </label>
                  <div className="photo-chips">
                    {photos.map((url, index) => <div key={url} className="photo-chip">
                        <img src={url} alt="Foto do cadastro" />
                        <button type="button" aria-label="Remover foto" onClick={() => setPhotos(photos.filter((_, i) => i !== index))}>
                          ×
                        </button>
                      </div>)}
                  </div>
                </div>
              </div>
            </div> : null}

          {error ? <div className="form-error" style={{ margin: "16px 0" }}>{error}</div> : null}

          <div className="form-actions" style={{ margin: "18px 0 70px" }}>
            <button type="submit" className="btn btn--navy" disabled={saving || !config}>
              {saving ? "Salvando…" : isAdmin ? "Publicar" : "Enviar para an\xE1lise"}
            </button>
            <Link href="/explore" className="btn btn--ghost">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>;
}

function RoleGate() {
  const { user } = useAuth();
  if (!CAN_CREATE.includes(user.role)) {
    return <div className="container" style={{ padding: "80px 0" }}>
        <div className="empty-state">Somente moradores colaboradores e a administração podem fazer cadastros.</div>
      </div>;
  }
  return <ContributionForm />;
}

function CriarContribuicao() {
  return <ProtectedRoute>
      <RoleGate />
    </ProtectedRoute>;
}
export {
  CriarContribuicao as default
};

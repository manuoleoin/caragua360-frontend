import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ProtectedRoute } from "@/components/ui-bits";
import { useAuth } from "@/contexts/AuthContext";

const CAN_CREATE = ["ADMIN", "RESIDENT"];

function EventForm() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const isAdmin = user.role === "ADMIN";
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    time: "",
    place: "",
    address: "",
    entryInfo: ""
  });
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function uploadPhoto(file) {
    try {
      const result = await api.upload("/uploads", file, "eventos");
      setPhotos((current) => [...current, result.url]);
      toast.success("Foto adicionada.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "N\xE3o foi poss\xEDvel enviar a foto.");
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (form.endDate && form.endDate < form.startDate) {
      setError("A data final n\xE3o pode ser anterior \xE0 data de in\xEDcio.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { event } = await api.post("/events", {
        name: form.name,
        description: form.description,
        // Meio-dia UTC evita que o fuso desloque a data para o dia anterior.
        startDate: `${form.startDate}T12:00:00Z`,
        endDate: form.endDate ? `${form.endDate}T12:00:00Z` : null,
        time: form.time || null,
        place: form.place,
        address: form.address || null,
        entryInfo: form.entryInfo || null,
        photos
      });
      if (isAdmin) {
        toast.success("Evento publicado.");
        navigate(`/eventos/${event.id}`);
      } else {
        toast.success("Evento enviado para an\xE1lise. Ele aparecer\xE1 no site ap\xF3s aprova\xE7\xE3o.");
        navigate("/eventos");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "N\xE3o foi poss\xEDvel cadastrar o evento.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="section" style={{ paddingTop: 0 }}>
      <div className="container narrow" style={{ maxWidth: 980 }}>
        <div className="page-head">
          <p className="eyebrow">Agenda cultural</p>
          <h1>CADASTRAR EVENTO</h1>
          <p>
            {isAdmin ? "Como administrador, o evento ser\xE1 publicado imediatamente na agenda." : "Ao enviar, a equipe do Caragua360 analisa o evento antes de publicar na agenda."}
          </p>
        </div>

        <form onSubmit={submit}>
          <div className="builder-card">
            <h2>Informações do evento</h2>
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="name">Nome do evento</label>
                <input id="name" className="input" value={form.name} onChange={set("name")} required minLength={2} maxLength={160} />
              </div>
              <div className="field">
                <label htmlFor="startDate">Data de início</label>
                <input id="startDate" type="date" className="input" value={form.startDate} onChange={set("startDate")} required />
              </div>
              <div className="field">
                <label htmlFor="endDate">Data final (opcional)</label>
                <input id="endDate" type="date" className="input" value={form.endDate} min={form.startDate || void 0} onChange={set("endDate")} />
              </div>
              <div className="field">
                <label htmlFor="time">Horário</label>
                <input id="time" className="input" placeholder="Ex.: 19h às 23h" value={form.time} onChange={set("time")} maxLength={120} />
              </div>
              <div className="field">
                <label htmlFor="place">Local</label>
                <input id="place" className="input" placeholder="Ex.: Praça da Cultura" value={form.place} onChange={set("place")} required minLength={2} maxLength={160} />
              </div>
              <div className="field span-2">
                <label htmlFor="address">Endereço (opcional)</label>
                <input id="address" className="input" value={form.address} onChange={set("address")} maxLength={255} />
              </div>
              <div className="field span-2">
                <label htmlFor="description">Descrição</label>
                <textarea id="description" className="textarea" value={form.description} onChange={set("description")} required minLength={10} maxLength={5000} />
              </div>
              <div className="field span-2">
                <label htmlFor="entryInfo">Informações de entrada (opcional)</label>
                <textarea id="entryInfo" className="textarea" placeholder="Ex.: Entrada gratuita, classificação livre" value={form.entryInfo} onChange={set("entryInfo")} maxLength={2000} />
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
                      <img src={url} alt="Foto do evento" />
                      <button type="button" aria-label="Remover foto" onClick={() => setPhotos(photos.filter((_, i) => i !== index))}>
                        ×
                      </button>
                    </div>)}
                </div>
              </div>
            </div>
          </div>

          {error ? <div className="form-error" style={{ margin: "16px 0" }}>{error}</div> : null}

          <div className="form-actions" style={{ margin: "18px 0 70px" }}>
            <button type="submit" className="btn btn--navy" disabled={saving}>
              {saving ? "Salvando…" : isAdmin ? "Publicar evento" : "Enviar para an\xE1lise"}
            </button>
            <Link href="/eventos" className="btn btn--ghost">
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
        <div className="empty-state">Somente residentes e a administração podem cadastrar eventos.</div>
      </div>;
  }
  return <EventForm />;
}

function CriarEvento() {
  return <ProtectedRoute>
      <RoleGate />
    </ProtectedRoute>;
}
export {
  CriarEvento as default
};

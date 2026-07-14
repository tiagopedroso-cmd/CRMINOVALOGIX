"use client";

import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { Lead, LeadInput, Stage, STAGES } from "@/types/lead";

function todayBR(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

const EMPTY: LeadInput = {
  grupo: "",
  nomeEmpresa: "",
  perfil: "",
  contato: "",
  site: "",
  instagram: "",
  cidade: "",
  bairro: "",
  origemLead: "",
  data1Mensagem: todayBR(),
  mensagemEnviada: "",
  status: STAGES[0],
  dataRetorno: "",
  followUp: "",
  observacao: "",
};

export function LeadDrawer({
  lead,
  initialStage,
  onClose,
  onSave,
  onDelete,
}: {
  lead: Lead | null;
  initialStage: Stage | null;
  onClose: () => void;
  onSave: (input: LeadInput, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [form, setForm] = useState<LeadInput>(() =>
    lead ? { ...lead } : { ...EMPTY, status: initialStage ?? STAGES[0] }
  );
  const [saving, setSaving] = useState(false);
  const isNew = !lead;

  const set = <K extends keyof LeadInput>(key: K, value: LeadInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.nomeEmpresa.trim()) return;
    setSaving(true);
    try {
      await onSave(form, lead?.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!lead) return;
    if (!confirm(`Excluir o lead "${lead.nomeEmpresa}"? Essa ação remove a linha da planilha.`)) return;
    setSaving(true);
    try {
      await onDelete(lead.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-navy-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-[17px] font-semibold">
            {isNew ? "Novo lead" : "Editar lead"}
          </h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-bg-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <Field label="Nome da empresa *">
            <input
              autoFocus
              value={form.nomeEmpresa}
              onChange={(e) => set("nomeEmpresa", e.target.value)}
              className="input"
              placeholder="Nome da empresa"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Grupo">
              <input
                value={form.grupo}
                onChange={(e) => set("grupo", e.target.value)}
                className="input"
                placeholder="Segmento/grupo"
              />
            </Field>
            <Field label="Perfil">
              <input
                value={form.perfil}
                onChange={(e) => set("perfil", e.target.value)}
                className="input"
                placeholder="Categoria do lead"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contato">
              <input
                value={form.contato}
                onChange={(e) => set("contato", e.target.value)}
                className="input"
                placeholder="(11) 90000-0000"
              />
            </Field>
            <Field label="Instagram">
              <input
                value={form.instagram}
                onChange={(e) => set("instagram", e.target.value)}
                className="input"
                placeholder="instagram.com/perfil"
              />
            </Field>
          </div>
          <Field label="Site">
            <input
              value={form.site}
              onChange={(e) => set("site", e.target.value)}
              className="input"
              placeholder="www.empresa.com.br"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cidade">
              <input
                value={form.cidade}
                onChange={(e) => set("cidade", e.target.value)}
                className="input"
                placeholder="Cidade"
              />
            </Field>
            <Field label="Bairro">
              <input
                value={form.bairro}
                onChange={(e) => set("bairro", e.target.value)}
                className="input"
                placeholder="Bairro"
              />
            </Field>
          </div>
          <Field label="Origem do lead">
            <input
              value={form.origemLead}
              onChange={(e) => set("origemLead", e.target.value)}
              className="input"
              placeholder="Prospecção Instagram, Indicação..."
            />
          </Field>
          <Field label="Etapa">
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value as Stage)}
              className="input"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data 1ª mensagem">
              <input
                value={form.data1Mensagem}
                onChange={(e) => set("data1Mensagem", e.target.value)}
                className="input"
                placeholder="dd/mm/aaaa"
              />
            </Field>
            <Field label="Data retorno">
              <input
                value={form.dataRetorno}
                onChange={(e) => set("dataRetorno", e.target.value)}
                className="input"
                placeholder="dd/mm/aaaa"
              />
            </Field>
          </div>
          <Field label="Mensagem enviada">
            <textarea
              value={form.mensagemEnviada}
              onChange={(e) => set("mensagemEnviada", e.target.value)}
              className="input min-h-[90px] resize-none"
              placeholder="Texto da mensagem enviada..."
            />
          </Field>
          <Field label="Follow-up">
            <input
              value={form.followUp}
              onChange={(e) => set("followUp", e.target.value)}
              className="input"
              placeholder="Status do follow-up"
            />
          </Field>
          <Field label="Observação">
            <textarea
              value={form.observacao}
              onChange={(e) => set("observacao", e.target.value)}
              className="input min-h-[90px] resize-none"
              placeholder="Notas sobre o lead..."
            />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          {!isNew ? (
            <button
              onClick={handleDelete}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-danger hover:bg-danger-bg disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Excluir
            </button>
          ) : (
            <span />
          )}
          <button
            onClick={handleSave}
            disabled={saving || !form.nomeEmpresa.trim()}
            className="rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white shadow-brand transition hover:bg-brand-600 disabled:opacity-50"
          >
            {saving ? "Salvando..." : isNew ? "Criar lead" : "Salvar alterações"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12.5px] font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

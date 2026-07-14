import { Stage } from "@/types/lead";

export const STAGE_STYLES: Record<Stage, { bar: string; badge: string; dot: string }> = {
  "Novo Lead": {
    bar: "bg-brand-400",
    badge: "bg-brand-50 text-brand-700",
    dot: "bg-brand-400",
  },
  "Mensagem Enviada": {
    bar: "bg-sky-400",
    badge: "bg-sky-50 text-sky-700",
    dot: "bg-sky-400",
  },
  Respondeu: {
    bar: "bg-warning",
    badge: "bg-warning-bg text-[#8A5A0F]",
    dot: "bg-warning",
  },
  "Em Negociação": {
    bar: "bg-violet-400",
    badge: "bg-violet-50 text-violet-700",
    dot: "bg-violet-400",
  },
  Fechado: {
    bar: "bg-success",
    badge: "bg-success-bg text-success",
    dot: "bg-success",
  },
  "Sem Interesse": {
    bar: "bg-danger",
    badge: "bg-danger-bg text-danger",
    dot: "bg-danger",
  },
};

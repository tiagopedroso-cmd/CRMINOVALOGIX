"use client";

import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { Lead, Stage } from "@/types/lead";
import { LeadCard } from "@/components/crm/LeadCard";
import { STAGE_STYLES } from "@/components/crm/stageStyles";

export function KanbanColumn({
  stage,
  leads,
  activeId,
  onOpenLead,
  onAddLead,
}: {
  stage: Stage;
  leads: Lead[];
  activeId: string | null;
  onOpenLead: (lead: Lead) => void;
  onAddLead: (stage: Stage) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const style = STAGE_STYLES[stage];

  return (
    <div className="flex w-[290px] shrink-0 flex-col rounded-[20px] bg-bg-200/60">
      <div className={`h-[3px] w-full rounded-t-[20px] ${style.bar}`} />
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2.5">
        <div>
          <h3 className="font-display text-[14px] font-semibold text-ink">{stage}</h3>
          <p className="mt-0.5 text-[12px] text-muted">
            {leads.length} {leads.length === 1 ? "lead" : "leads"}
          </p>
        </div>
        <button
          onClick={() => onAddLead(stage)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-brand-700"
          aria-label={`Adicionar lead em ${stage}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-1 flex-col gap-2.5 rounded-b-[20px] p-2.5 pt-0 transition-colors
          ${isOver ? "bg-brand-50" : ""}`}
      >
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onOpen={onOpenLead} dragging={activeId === lead.id} />
        ))}
        {leads.length === 0 && (
          <div className="rounded-[14px] border border-dashed border-line-strong py-6 text-center text-[12.5px] text-muted-2">
            Arraste um lead aqui
          </div>
        )}
      </div>
    </div>
  );
}

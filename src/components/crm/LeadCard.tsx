"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AtSign, MapPin, Phone } from "lucide-react";
import { Lead } from "@/types/lead";

export function LeadCard({
  lead,
  onOpen,
  dragging,
}: {
  lead: Lead;
  onOpen: (lead: Lead) => void;
  dragging?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const location = [lead.cidade, lead.bairro].filter(Boolean).join(" · ");

  return (
    <button
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onOpen(lead)}
      className={`w-full text-left rounded-[14px] border border-line bg-card p-3.5 shadow-sm transition
        hover:shadow-md hover:border-line-strong active:cursor-grabbing cursor-grab
        ${isDragging || dragging ? "opacity-40" : ""}`}
    >
      <p className="font-display text-[15px] font-semibold text-ink leading-tight">
        {lead.nomeEmpresa || "Sem nome"}
      </p>
      {lead.instagram && (
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
          <AtSign className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{lead.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "@")}</span>
        </p>
      )}
      {lead.contato && (
        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{lead.contato}</span>
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        {location ? (
          <span className="flex min-w-0 items-center gap-1 text-[12px] text-muted-2">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </span>
        ) : (
          <span />
        )}
        {lead.grupo && (
          <span className="shrink-0 rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            {lead.grupo}
          </span>
        )}
      </div>
    </button>
  );
}

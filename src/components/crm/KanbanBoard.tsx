"use client";

import { useMemo, useState } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Plus, Search } from "lucide-react";
import Image from "next/image";
import { Lead, LeadInput, Stage, STAGES } from "@/types/lead";
import { KanbanColumn } from "@/components/crm/KanbanColumn";
import { LeadCard } from "@/components/crm/LeadCard";
import { LeadDrawer } from "@/components/crm/LeadDrawer";

export function KanbanBoard({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [drawerStage, setDrawerStage] = useState<Stage | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.nomeEmpresa.toLowerCase().includes(q) ||
        l.perfil.toLowerCase().includes(q) ||
        l.instagram.toLowerCase().includes(q) ||
        l.contato.toLowerCase().includes(q)
    );
  }, [leads, query]);

  const columns = useMemo(() => {
    const map = new Map<Stage, Lead[]>();
    STAGES.forEach((s) => map.set(s, []));
    filtered.forEach((l) => map.get(l.status)?.push(l));
    return map;
  }, [filtered]);

  const activeLead = leads.find((l) => l.id === activeId) ?? null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const leadId = String(active.id);
    const newStage = over.id as Stage;
    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.status === newStage) return;

    const previous = lead.status;
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: newStage } : l)));

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStage }),
      });
      if (!res.ok) throw new Error("Falha ao atualizar status");
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: previous } : l)));
    }
  };

  const openExisting = (lead: Lead) => {
    setDrawerLead(lead);
    setDrawerStage(null);
    setDrawerOpen(true);
  };

  const openNew = (stage: Stage) => {
    setDrawerLead(null);
    setDrawerStage(stage);
    setDrawerOpen(true);
  };

  const handleSave = async (input: LeadInput, id?: string) => {
    if (id) {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error("Falha ao salvar lead");
      const { lead } = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === id ? lead : l)));
    } else {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error("Falha ao criar lead");
      const { lead } = await res.json();
      setLeads((prev) => [...prev, lead]);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Falha ao excluir lead");
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="flex h-screen flex-col bg-bg">
      <header className="flex items-center gap-4 border-b border-line bg-white px-6 py-3.5">
        <Image src="/inovalogix-logo.png" alt="InovaLogix" width={110} height={42} className="h-8 w-auto" priority />
        <div className="h-6 w-px bg-line" />
        <h1 className="font-display text-[16px] font-semibold text-ink">CRM</h1>

        <div className="ml-auto flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar empresa, perfil ou contato..."
              className="w-64 rounded-full border border-line bg-bg py-2 pl-9 pr-3.5 text-[13.5px] outline-none transition focus:border-brand focus:bg-white focus:shadow-[var(--ring)]"
            />
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 text-[13px] font-semibold text-brand-700 sm:flex">
            {leads.length} {leads.length === 1 ? "lead" : "leads"}
          </div>
          <button
            onClick={() => openNew(STAGES[0])}
            className="flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-[13.5px] font-semibold text-white shadow-brand transition hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" />
            Novo lead
          </button>
        </div>
      </header>

      <DndContext id="crm-kanban" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 gap-4 overflow-x-auto px-6 py-5">
          {STAGES.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              leads={columns.get(stage) ?? []}
              activeId={activeId}
              onOpenLead={openExisting}
              onAddLead={openNew}
            />
          ))}
        </div>

        <DragOverlay>
          {activeLead ? (
            <div className="w-[266px] rotate-2">
              <LeadCard lead={activeLead} onOpen={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {drawerOpen && (
        <LeadDrawer
          lead={drawerLead}
          initialStage={drawerStage}
          onClose={() => setDrawerOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

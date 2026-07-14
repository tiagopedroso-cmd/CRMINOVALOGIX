import { NextRequest, NextResponse } from "next/server";
import { deleteLead, updateLead, updateLeadStatus } from "@/lib/sheets";
import { LeadInput, Stage } from "@/types/lead";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = (await request.json()) as Partial<LeadInput>;
    const keys = Object.keys(body);

    if (keys.length === 1 && keys[0] === "status") {
      await updateLeadStatus(id, body.status as Stage);
      return NextResponse.json({ ok: true });
    }

    const lead = await updateLead(id, body as LeadInput);
    return NextResponse.json({ lead });
  } catch (error) {
    console.error("Erro ao atualizar lead:", error);
    return NextResponse.json({ error: "Falha ao atualizar lead na planilha" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await deleteLead(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Erro ao excluir lead:", error);
    return NextResponse.json({ error: "Falha ao excluir lead na planilha" }, { status: 500 });
  }
}

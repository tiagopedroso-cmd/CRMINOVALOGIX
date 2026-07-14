import { NextRequest, NextResponse } from "next/server";
import { createLead, getLeads } from "@/lib/sheets";
import { LeadInput } from "@/types/lead";

export async function GET() {
  try {
    const leads = await getLeads();
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("Erro ao buscar leads:", error);
    return NextResponse.json({ error: "Falha ao buscar leads da planilha" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as LeadInput;
    if (!body.nomeEmpresa || !body.nomeEmpresa.trim()) {
      return NextResponse.json({ error: "Nome da empresa é obrigatório" }, { status: 400 });
    }
    const lead = await createLead(body);
    return NextResponse.json({ lead }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar lead:", error);
    return NextResponse.json({ error: "Falha ao criar lead na planilha" }, { status: 500 });
  }
}

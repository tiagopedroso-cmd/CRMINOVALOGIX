import { getLeads } from "@/lib/sheets";
import { KanbanBoard } from "@/components/crm/KanbanBoard";

export const dynamic = "force-dynamic";

export default async function CrmPage() {
  const leads = await getLeads();
  return <KanbanBoard initialLeads={leads} />;
}

import { google, sheets_v4 } from "googleapis";
import { Lead, LeadInput, Stage, STAGES } from "@/types/lead";
import { MOCK_LEADS } from "@/lib/mockLeads";

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
const CLIENT_EMAIL = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n");
const GID = Number(process.env.GOOGLE_SHEETS_GID ?? "0");

export const SHEETS_CONFIGURED = Boolean(SPREADSHEET_ID && CLIENT_EMAIL && PRIVATE_KEY);

const HEADER_ALIASES: Record<keyof LeadInput, string[]> = {
  grupo: ["grupo", "group"],
  nomeEmpresa: ["nome empresa", "empresa", "nome da empresa", "company"],
  perfil: ["perfil", "profile"],
  contato: ["contato", "telefone", "celular", "whatsapp", "phone", "contact"],
  site: ["site", "website"],
  instagram: ["instagram", "insta"],
  cidade: ["cidade", "city"],
  bairro: ["bairro", "neighborhood"],
  origemLead: ["origem lead", "origem", "fonte", "source"],
  data1Mensagem: ["data 1a mensagem", "data 1ª mensagem", "data primeira mensagem"],
  mensagemEnviada: ["mensagem enviada", "message sent"],
  status: ["status", "etapa", "estagio", "estágio", "fase"],
  dataRetorno: ["data retorno", "data de retorno"],
  followUp: ["follow-up", "followup", "follow up"],
  observacao: ["observacao", "observação", "observacoes", "observações", "obs", "notas", "notes"],
};

const DIACRITICS_RE = /[̀-ͯ]/g;

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(DIACRITICS_RE, "")
    .trim()
    .toLowerCase();
}

function buildHeaderIndex(headers: string[]): Record<keyof LeadInput, number> {
  const normalizedHeaders = headers.map(normalize);
  const index = {} as Record<keyof LeadInput, number>;
  for (const field of Object.keys(HEADER_ALIASES) as (keyof LeadInput)[]) {
    const aliases = HEADER_ALIASES[field].map(normalize);
    index[field] = normalizedHeaders.findIndex((h) => aliases.includes(h));
  }
  return index;
}

function parseStatus(raw: string | undefined): Stage {
  const found = STAGES.find((s) => normalize(s) === normalize(raw ?? ""));
  return found ?? STAGES[0];
}

let sheetsClientPromise: Promise<sheets_v4.Sheets> | null = null;

function getSheetsClient(): Promise<sheets_v4.Sheets> {
  if (!sheetsClientPromise) {
    const auth = new google.auth.JWT({
      email: CLIENT_EMAIL,
      key: PRIVATE_KEY,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    sheetsClientPromise = Promise.resolve(google.sheets({ version: "v4", auth }));
  }
  return sheetsClientPromise;
}

let sheetTitleCache: string | null = null;

async function getSheetTitle(sheets: sheets_v4.Sheets): Promise<string> {
  if (sheetTitleCache) return sheetTitleCache;
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const sheet = meta.data.sheets?.find((s) => s.properties?.sheetId === GID);
  sheetTitleCache = sheet?.properties?.title ?? meta.data.sheets?.[0]?.properties?.title ?? "Sheet1";
  return sheetTitleCache;
}

interface SheetSnapshot {
  title: string;
  headers: string[];
  headerIndex: Record<keyof LeadInput, number>;
  rows: string[][];
}

async function readSheet(sheets: sheets_v4.Sheets): Promise<SheetSnapshot> {
  const title = await getSheetTitle(sheets);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${title}!A1:Z2000`,
  });
  const values = res.data.values ?? [];
  const headers = values[0] ?? [];
  const rows = values.slice(1);
  return { title, headers, headerIndex: buildHeaderIndex(headers), rows };
}

function rowToLead(row: string[], rowNumber: number, headerIndex: Record<keyof LeadInput, number>): Lead {
  const get = (field: keyof LeadInput) => {
    const idx = headerIndex[field];
    return idx >= 0 ? row[idx] ?? "" : "";
  };
  return {
    id: String(rowNumber),
    grupo: get("grupo"),
    nomeEmpresa: get("nomeEmpresa"),
    perfil: get("perfil"),
    contato: get("contato"),
    site: get("site"),
    instagram: get("instagram"),
    cidade: get("cidade"),
    bairro: get("bairro"),
    origemLead: get("origemLead"),
    data1Mensagem: get("data1Mensagem"),
    mensagemEnviada: get("mensagemEnviada"),
    status: parseStatus(get("status")),
    dataRetorno: get("dataRetorno"),
    followUp: get("followUp"),
    observacao: get("observacao"),
  };
}

function leadToRow(input: LeadInput, headers: string[], headerIndex: Record<keyof LeadInput, number>): string[] {
  const row = new Array(headers.length).fill("");
  for (const field of Object.keys(HEADER_ALIASES) as (keyof LeadInput)[]) {
    const idx = headerIndex[field];
    if (idx >= 0) {
      row[idx] = String(input[field] ?? "");
    }
  }
  return row;
}

function columnLetter(index: number): string {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

export async function getLeads(): Promise<Lead[]> {
  if (!SHEETS_CONFIGURED) return MOCK_LEADS;
  const sheets = await getSheetsClient();
  const { headerIndex, rows } = await readSheet(sheets);
  return rows
    .map((row, i) => ({ row, rowNumber: i + 2 }))
    .filter(({ row }) => row.some((cell) => cell && cell.trim() !== ""))
    .map(({ row, rowNumber }) => rowToLead(row, rowNumber, headerIndex));
}

export async function createLead(input: LeadInput): Promise<Lead> {
  if (!SHEETS_CONFIGURED) {
    const id = String(Date.now());
    const lead: Lead = { id, ...input };
    MOCK_LEADS.push(lead);
    return lead;
  }
  const sheets = await getSheetsClient();
  const { title, headers, headerIndex } = await readSheet(sheets);
  const row = leadToRow(input, headers, headerIndex);
  const appendRes = await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${title}!A1`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
  const updatedRange = appendRes.data.updates?.updatedRange ?? "";
  const match = updatedRange.match(/(\d+)(?::|$)/);
  const rowNumber = match ? Number(match[1]) : NaN;
  return { id: String(rowNumber), ...input };
}

export async function updateLead(id: string, input: LeadInput): Promise<Lead> {
  if (!SHEETS_CONFIGURED) {
    const idx = MOCK_LEADS.findIndex((l) => l.id === id);
    const lead: Lead = { id, ...input };
    if (idx >= 0) MOCK_LEADS[idx] = lead;
    return lead;
  }
  const sheets = await getSheetsClient();
  const { title, headers, headerIndex } = await readSheet(sheets);
  const row = leadToRow(input, headers, headerIndex);
  const lastCol = columnLetter(headers.length - 1);
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${title}!A${id}:${lastCol}${id}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [row] },
  });
  return { id, ...input };
}

export async function updateLeadStatus(id: string, status: Stage): Promise<void> {
  if (!SHEETS_CONFIGURED) {
    const lead = MOCK_LEADS.find((l) => l.id === id);
    if (lead) lead.status = status;
    return;
  }
  const sheets = await getSheetsClient();
  const { title, headerIndex } = await readSheet(sheets);
  const statusIdx = headerIndex.status;
  if (statusIdx < 0) throw new Error("Coluna de status não encontrada na planilha");
  const col = columnLetter(statusIdx);
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${title}!${col}${id}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[status]] },
  });
}

export async function deleteLead(id: string): Promise<void> {
  if (!SHEETS_CONFIGURED) {
    const idx = MOCK_LEADS.findIndex((l) => l.id === id);
    if (idx >= 0) MOCK_LEADS.splice(idx, 1);
    return;
  }
  const sheets = await getSheetsClient();
  const rowIndex = Number(id) - 1;
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: GID,
              dimension: "ROWS",
              startIndex: rowIndex,
              endIndex: rowIndex + 1,
            },
          },
        },
      ],
    },
  });
}

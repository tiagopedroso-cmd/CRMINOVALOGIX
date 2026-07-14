// TODO: confirmar com o usuário os valores reais usados na coluna STATUS da planilha.
// Estes são um placeholder até a confirmação.
export const STAGES = [
  "Novo Lead",
  "Mensagem Enviada",
  "Respondeu",
  "Em Negociação",
  "Fechado",
  "Sem Interesse",
] as const;

export type Stage = (typeof STAGES)[number];

export interface Lead {
  id: string;
  grupo: string;
  nomeEmpresa: string;
  perfil: string;
  contato: string;
  site: string;
  instagram: string;
  cidade: string;
  bairro: string;
  origemLead: string;
  data1Mensagem: string;
  mensagemEnviada: string;
  status: Stage;
  dataRetorno: string;
  followUp: string;
  observacao: string;
}

export type LeadInput = Omit<Lead, "id">;

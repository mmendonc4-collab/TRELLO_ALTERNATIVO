export type ProposalStatus = 'Recebido' | 'Em Produção' | 'Finalizado';

export type DocumentSlotType = 'edital' | 'tr' | 'anexo';

export interface Engineer {
  id: string;
  name: string;
  role: string;
  specialty: string;
  crea?: string;
  avatarUrl: string;
  accentColor: string;
}

export interface ProposalDocument {
  id: string;
  type: DocumentSlotType;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  pageCount: number;
  extractedText: string;
  isSample?: boolean;
  /** Caminho reservado para futura persistência no Supabase Storage */
  storagePath?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface CardComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  mode?: 'gemini' | 'simulation';
  sources?: string[];
}

export interface ProposalCard {
  id: string;
  columnId: string;
  order: number;
  code: string;
  title: string;
  consortium: string;
  status: ProposalStatus;
  assigneeId: string;
  dueDate: string; // YYYY-MM-DD
  disciplines: string[];
  description: string;
  edital: ProposalDocument | null;
  termoReferencia: ProposalDocument | null;
  attachments: ProposalDocument[];
  checklists: Checklist[];
  comments: CardComment[];
  aiChat: AIChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  order: number;
  accentColor: string;
}

export interface BoardState {
  version: number;
  boardId: string;
  boardTitle: string;
  boardSubtitle: string;
  columns: KanbanColumn[];
  cards: ProposalCard[];
  members: Engineer[];
  updatedAt: string;
}

export interface BoardFilters {
  search: string;
  assigneeId: string | null;
  status: ProposalStatus | 'Todos';
  consortium: string;
}

export const PROPOSAL_STATUSES: ProposalStatus[] = [
  'Recebido',
  'Em Produção',
  'Finalizado',
];

export const DISCIPLINE_SUGGESTIONS: string[] = [
  'Supervisão Rodoviária',
  'Drenagem Urbana',
  'Projeto Executivo',
  'OAE / Pontes',
  'Geotecnia',
  'Saneamento Básico',
  'Gerenciamento de Obras',
  'BIM / Infraestrutura',
  'Pavimentação',
  'Meio Ambiente',
  'Ferrovias',
  'Energia & Subestações',
];

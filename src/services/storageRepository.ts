import { createInitialBoardState } from '../data/initialData';
import type { BoardState, DocumentSlotType, ProposalDocument } from '../types/kanban';

const STORAGE_KEY = 'engflow_proposal_state_v1';

/**
 * Contrato de repositório abstraído para permitir troca transparente entre
 * persistência local (localStorage) e backend Supabase (Auth + Postgres + Storage)
 * sem alterar os componentes de interface.
 */
export interface IBoardRepository {
  readonly providerName: 'localStorage' | 'supabase';
  loadBoard(): Promise<BoardState>;
  saveBoard(state: BoardState): Promise<void>;
  resetToDemo(): Promise<BoardState>;
  uploadDocument?(
    cardId: string,
    slot: DocumentSlotType,
    file: File,
    extractedText: string,
    pageCount: number
  ): Promise<ProposalDocument>;
  exportBackupJson(state: BoardState): string;
  parseBackupJson(jsonText: string): BoardState;
}

/**
 * Valida a integridade estrutural de um JSON importado ou carregado do storage.
 */
function validateBoardState(raw: unknown): BoardState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Estrutura JSON inválida: objeto raiz ausente.');
  }

  const candidate = raw as Partial<BoardState>;
  if (!Array.isArray(candidate.columns) || !Array.isArray(candidate.cards) || !Array.isArray(candidate.members)) {
    throw new Error('Arquivo de backup incompleto: colunas, cards ou membros não encontrados.');
  }

  return {
    version: typeof candidate.version === 'number' ? candidate.version : 1,
    boardId: candidate.boardId || 'board-licitacoes-2026',
    boardTitle: candidate.boardTitle || 'Licitações & Propostas Técnicas 2026',
    boardSubtitle:
      candidate.boardSubtitle || 'Pipeline de Engenharia Consultiva, Consórcios & Editais Públicos',
    columns: candidate.columns,
    cards: candidate.cards,
    members: candidate.members,
    updatedAt: candidate.updatedAt || new Date().toISOString(),
  };
}

/**
 * Implementação padrão imediata via localStorage (funciona 100% offline/edge).
 */
export class LocalStorageBoardRepository implements IBoardRepository {
  readonly providerName = 'localStorage' as const;

  async loadBoard(): Promise<BoardState> {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const initial = createInitialBoardState();
        await this.saveBoard(initial);
        return initial;
      }
      const parsed: unknown = JSON.parse(saved);
      return validateBoardState(parsed);
    } catch {
      const fallback = createInitialBoardState();
      await this.saveBoard(fallback);
      return fallback;
    }
  }

  async saveBoard(state: BoardState): Promise<void> {
    const payload: BoardState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Caso o texto extraído de múltiplos PDFs grandes exceda a cota do localStorage,
      // aplica compactação segura preservando metadados e os primeiros 60k caracteres por documento.
      const compacted: BoardState = {
        ...payload,
        cards: payload.cards.map((card) => ({
          ...card,
          edital: card.edital
            ? { ...card.edital, extractedText: card.edital.extractedText.slice(0, 60_000) }
            : null,
          termoReferencia: card.termoReferencia
            ? {
                ...card.termoReferencia,
                extractedText: card.termoReferencia.extractedText.slice(0, 60_000),
              }
            : null,
        })),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compacted));
    }
  }

  async resetToDemo(): Promise<BoardState> {
    const initial = createInitialBoardState();
    await this.saveBoard(initial);
    return initial;
  }

  exportBackupJson(state: BoardState): string {
    return JSON.stringify(
      {
        ...state,
        exportedAt: new Date().toISOString(),
        application: 'EngFlow Proposal',
      },
      null,
      2
    );
  }

  parseBackupJson(jsonText: string): BoardState {
    const parsed: unknown = JSON.parse(jsonText);
    return validateBoardState(parsed);
  }
}

/**
 * Arquitetura pronta para Supabase (próxima fase: Auth + Postgres + Storage).
 * Basta instalar `@supabase/supabase-js`, definir `VITE_SUPABASE_URL` e
 * `VITE_SUPABASE_ANON_KEY`, e ativar esta implementação em `getBoardRepository()`.
 *
 * Tabelas sugeridas no Supabase:
 * - `boards` (id, title, subtitle, updated_at)
 * - `kanban_columns` (id, board_id, title, position, accent_color)
 * - `engineers` (id, name, role, specialty, crea, avatar_url, accent_color)
 * - `proposal_cards` (id, board_id, column_id, position, code, title, consortium, status, assignee_id, due_date, disciplines, description, checklists, comments)
 * - `proposal_documents` (id, card_id, slot_type, file_name, file_size, page_count, extracted_text, storage_path)
 * Bucket Storage sugerido: `licitacao-pdfs` (privado com RLS por organização).
 */
export class SupabaseBoardRepository implements IBoardRepository {
  readonly providerName = 'supabase' as const;
  private readonly fallback = new LocalStorageBoardRepository();
  readonly supabaseUrl: string;
  readonly supabaseAnonKey: string;

  constructor(supabaseUrl: string, supabaseAnonKey: string) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseAnonKey = supabaseAnonKey;
  }

  async loadBoard(): Promise<BoardState> {
    // Integração futura: supabase.from('boards').select('*, kanban_columns(*), proposal_cards(*)')
    return this.fallback.loadBoard();
  }

  async saveBoard(state: BoardState): Promise<void> {
    // Integração futura: upsert transacional nas tabelas do Postgres com RLS
    return this.fallback.saveBoard(state);
  }

  async resetToDemo(): Promise<BoardState> {
    return this.fallback.resetToDemo();
  }

  async uploadDocument(
    cardId: string,
    slot: DocumentSlotType,
    file: File,
    extractedText: string,
    pageCount: number
  ): Promise<ProposalDocument> {
    const storagePath = `cards/${cardId}/${slot}/${Date.now()}_${file.name}`;
    // Integração futura: await supabase.storage.from('licitacao-pdfs').upload(storagePath, file)
    return {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: slot,
      fileName: file.name,
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      pageCount,
      extractedText,
      storagePath,
    };
  }

  exportBackupJson(state: BoardState): string {
    return this.fallback.exportBackupJson(state);
  }

  parseBackupJson(jsonText: string): BoardState {
    return this.fallback.parseBackupJson(jsonText);
  }
}

let activeRepository: IBoardRepository | null = null;

export function getBoardRepository(): IBoardRepository {
  if (activeRepository) return activeRepository;

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    activeRepository = new SupabaseBoardRepository(supabaseUrl, supabaseKey);
  } else {
    activeRepository = new LocalStorageBoardRepository();
  }

  return activeRepository;
}

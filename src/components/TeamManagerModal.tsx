import React, { useRef, useState } from 'react';
import {
  Camera,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  X,
  Sparkles,
} from 'lucide-react';
import type { Engineer, ProposalCard } from '../types/kanban';
import { createInitialsAvatarSvg } from '../utils/avatars';

interface TeamManagerModalProps {
  members: Engineer[];
  cards: ProposalCard[];
  onClose: () => void;
  onAddMember: (member: Omit<Engineer, 'id'>) => void;
  onUpdateMember: (member: Engineer) => void;
  onDeleteMember: (memberId: string) => void;
}

const ACCENT_PALETTE = [
  '#3B82F6',
  '#0EA5E9',
  '#6366F1',
  '#10B981',
  '#F59E0B',
  '#EC4899',
];

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const TeamManagerModal: React.FC<TeamManagerModalProps> = ({
  members,
  cards,
  onClose,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [crea, setCrea] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [accentColor, setAccentColor] = useState(ACCENT_PALETTE[0]);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setSpecialty('');
    setCrea('');
    setAvatarUrl('');
    setAccentColor(ACCENT_PALETTE[members.length % ACCENT_PALETTE.length]);
  };

  const startEdit = (member: Engineer) => {
    setEditingId(member.id);
    setName(member.name);
    setRole(member.role);
    setSpecialty(member.specialty);
    setCrea(member.crea || '');
    setAvatarUrl(member.avatarUrl);
    setAccentColor(member.accentColor || '#3B82F6');
  };

  const handlePhotoUpload = async (file: File) => {
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch {
      // ignora arquivo inválido
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;

    const finalAvatar =
      avatarUrl.trim() || createInitialsAvatarSvg(name.trim(), accentColor);

    if (editingId) {
      onUpdateMember({
        id: editingId,
        name: name.trim(),
        role: role.trim(),
        specialty: specialty.trim() || 'Engenharia Consultiva',
        crea: crea.trim() || undefined,
        avatarUrl: finalAvatar,
        accentColor,
      });
    } else {
      onAddMember({
        name: name.trim(),
        role: role.trim(),
        specialty: specialty.trim() || 'Engenharia Consultiva',
        crea: crea.trim() || undefined,
        avatarUrl: finalAvatar,
        accentColor,
      });
    }
    resetForm();
  };

  const previewAvatar =
    avatarUrl.trim() || createInitialsAvatarSvg(name || 'EN', accentColor);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-obsidian-900 border border-slate-700/80 rounded-2xl shadow-modal flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-cobalt-400" />
              Equipe Técnica & Engenheiros Responsáveis
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cadastre engenheiros com foto, cargo e especialidade. Alterações atualizam instantaneamente os cards do quadro.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo em 2 colunas */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
          {/* Lista de Membros */}
          <div className="lg:col-span-7 p-5 space-y-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Membros Cadastrados ({members.length})
              </span>
            </div>

            {members.map((member) => {
              const assignedCount = cards.filter((c) => c.assigneeId === member.id).length;
              const isEditing = editingId === member.id;

              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                    isEditing
                      ? 'bg-cobalt-600/10 border-cobalt-500/50'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-700 shrink-0 bg-slate-800"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-100 truncate">
                          {member.name}
                        </p>
                        {member.crea && (
                          <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/80">
                            {member.crea}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-cobalt-300 font-medium truncate">
                        {member.role}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {member.specialty} • {assignedCount}{' '}
                        {assignedCount === 1 ? 'proposta' : 'propostas'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(member)}
                      title="Editar membro"
                      className="p-2 rounded-lg text-slate-400 hover:text-cobalt-300 hover:bg-slate-800 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={members.length <= 1}
                      onClick={() => onDeleteMember(member.id)}
                      title={
                        members.length <= 1
                          ? 'Mantenha ao menos um membro na equipe'
                          : 'Remover membro'
                      }
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Formulário Novo / Editar Membro */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 p-5 space-y-4 bg-slate-950/40">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                {editingId ? 'Editar Engenheiro' : 'Adicionar Engenheiro'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            {/* Preview + Upload de Foto */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <img
                src={previewAvatar}
                alt="Preview avatar"
                className="w-14 h-14 rounded-full object-cover ring-2 ring-cobalt-500/40 bg-slate-800 shrink-0"
              />
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    <Camera className="w-3.5 h-3.5 text-cobalt-400" />
                    Subir foto
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                    title="Usar avatar com iniciais"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Iniciais
                  </button>
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoUpload(file);
                    e.target.value = '';
                  }}
                />
                <p className="text-[11px] text-slate-500">
                  PNG/JPG local ou cole uma URL abaixo.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Eng. Lucas Ferraz"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Cargo / Função *
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Ex.: Coordenador de Projetos Rodoviários"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Especialidade Técnica
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Ex.: Pavimentação, BIM 4D, Supervisão DNIT"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    CREA (Opcional)
                  </label>
                  <input
                    type="text"
                    value={crea}
                    onChange={(e) => setCrea(e.target.value)}
                    placeholder="CREA-SP 506..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Cor de Destaque
                  </label>
                  <div className="flex items-center gap-1.5 h-[34px]">
                    {ACCENT_PALETTE.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAccentColor(hex)}
                        style={{ backgroundColor: hex }}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          accentColor === hex
                            ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-950'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  URL da Foto de Perfil (Opcional)
                </label>
                <input
                  type="url"
                  value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold transition-colors shadow-sm shadow-cobalt-600/30"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Salvar Alterações' : 'Adicionar à Equipe'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

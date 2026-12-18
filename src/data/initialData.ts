import type { BoardState, Engineer } from '../types/kanban';
import { createEngineerAvatarSvg } from '../utils/avatars';
import { getRelativeIsoDate } from '../utils/dateUtils';

export const INITIAL_ENGINEERS: Engineer[] = [
  {
    id: 'eng-ricardo',
    name: 'Eng. Ricardo Vasconcelos',
    role: 'Coordenador Técnico Sênior',
    specialty: 'Rodovias, Pavimentação & Supervisão DNIT',
    crea: 'CREA-SP 5062194810',
    accentColor: '#3B82F6',
    avatarUrl: createEngineerAvatarSvg({
      bgFrom: '#1D4ED8',
      bgTo: '#0F172A',
      skin: '#E6B89C',
      hair: '#1E293B',
      shirt: '#1E3A8A',
      glasses: true,
      beard: true,
    }),
  },
  {
    id: 'eng-camila',
    name: 'Eng. Camila Nogueira',
    role: 'Especialista em Hidrologia',
    specialty: 'Macrodrenagem Urbana & Saneamento',
    crea: 'CREA-MG 184920/D',
    accentColor: '#0EA5E9',
    avatarUrl: createEngineerAvatarSvg({
      bgFrom: '#0369A1',
      bgTo: '#0F172A',
      skin: '#F1C6A8',
      hair: '#3B2314',
      shirt: '#0C4A6E',
      longHair: true,
    }),
  },
  {
    id: 'eng-eduardo',
    name: 'Eng. Eduardo Takahashi',
    role: 'Gerente de Estruturas & BIM',
    specialty: 'Obras de Arte Especiais (OAE) & Pontes',
    crea: 'CREA-PR 119402/D',
    accentColor: '#6366F1',
    avatarUrl: createEngineerAvatarSvg({
      bgFrom: '#4338CA',
      bgTo: '#0F172A',
      skin: '#F0C9A9',
      hair: '#0F172A',
      shirt: '#312E81',
      glasses: true,
    }),
  },
  {
    id: 'eng-mariana',
    name: 'Eng. Mariana Albuquerque',
    role: 'Coordenadora de Propostas',
    specialty: 'Orçamento Técnico, LDI & Lei 14.133/2021',
    crea: 'CREA-RJ 2014109822',
    accentColor: '#10B981',
    avatarUrl: createEngineerAvatarSvg({
      bgFrom: '#047857',
      bgTo: '#0F172A',
      skin: '#C88D69',
      hair: '#1C1917',
      shirt: '#065F46',
      longHair: true,
      glasses: true,
    }),
  },
  {
    id: 'eng-felipe',
    name: 'Eng. Felipe Mendonça',
    role: 'Especialista em Geotecnia',
    specialty: 'Contenções, Túneis & Fundações Profundas',
    crea: 'CREA-RS 172304/D',
    accentColor: '#F59E0B',
    avatarUrl: createEngineerAvatarSvg({
      bgFrom: '#B45309',
      bgTo: '#0F172A',
      skin: '#DDA584',
      hair: '#292524',
      shirt: '#78350F',
      beard: true,
    }),
  },
];

const EDITAL_BR116_TEXT = `EDITAL DE CONCORRÊNCIA ELETRÔNICA Nº 042/2026 — DNIT / SR-MG
MODALIDADE: TÉCNICA E PREÇO (Lei nº 14.133/2021) — PESO 70% TÉCNICA / 30% PREÇO

1. OBJETO
Contratação de empresa ou consórcio especializado para execução dos Serviços Técnicos Especializados de Supervisão, Controle Tecnológico e Apoio à Fiscalização das obras de duplicação, restauração e adequação de capacidade da Rodovia BR-116/MG, lote 04, extensão total de 68,4 km (km 412,0 ao km 480,4).

2. CONDIÇÕES DE PARTICIPAÇÃO E CONSÓRCIOS
2.1 É permitida a participação de empresas reunidas em consórcio, limitado ao máximo de 3 (três) empresas, com indicação obrigatória da empresa líder detentora de no mínimo 40% de participação.
2.2 Qualificação Técnico-Operacional: Comprovação mediante Certidão de Acervo Técnico (CAT) com atestado registrado no CREA de supervisão de obras rodoviárias de duplicação ou restauração com extensão mínima acumulada de 34,0 km e supervisão de Obras de Arte Especiais (OAE) com vão livre mínimo de 30,0 m.

3. CRITÉRIOS DE PONTUAÇÃO TÉCNICA (TOTAL: 100 PONTOS)
3.1 Conhecimento do Problema e Visita Técnica Orientada: até 20 pontos (avaliação da caracterização do trecho, interferências críticas, passivos ambientais e diagnóstico de pavimento).
3.2 Plano de Trabalho e Metodologia Executiva: até 35 pontos (estrutura organizacional, fluxos de controle tecnológico de CBUQ e concreto, uso de BIM 4D/5D e monitoramento por VANT/LiDAR).
3.3 Experiência da Proponente (Acervo Técnico): até 20 pontos (4 pontos por atestado aderente em rodovias federais/estaduais de pista dupla, limitado a 5 atestados).
3.4 Qualificação da Equipe Chave: até 25 pontos (Coordenador Geral: até 8 pts; Eng. Residente Sênior: até 6 pts; Especialista em Pavimentação: até 5 pts; Especialista em OAE: até 3 pts; Especialista Ambiental: até 3 pts).
3.5 Nota Técnica Mínima Classificatória: 70,0 pontos. Propostas com nota inferior ou zeradas em qualquer subcritério serão desclassificadas.

4. PRAZOS E PROTOCOLO
4.1 Prazo de execução contratual: 24 (vinte e quatro) meses consecutivos.
4.2 Limite para esclarecimentos e impugnações: até 3 dias úteis antes da abertura.
4.3 Garantia da proposta: 1% do valor estimado global (R$ 18.450.000,00).`;

const TR_BR116_TEXT = `TERMO DE REFERÊNCIA — ANEXO I — SUPERVISÃO RODOVIÁRIA BR-116/MG (LOTE 04)

1. ESCOPO DOS SERVIÇOS E ENTREGÁVEIS OBRIGATÓRIOS
A contratada deverá implantar Escritório Técnico de Campo no município de Governador Valadares/MG em até 15 dias corridos após a Ordem de Serviço (OS).
Entregáveis Mensais e Periódicos:
- Relatório Inicial de Mobilização e Diagnóstico de Trecho (entregue em até 30 dias da OS);
- Relatório Mensal de Andamento das Obras (RMAO) com curvas S física e financeira, até o 5º dia útil do mês subsequente;
- Boletins Quinzenais de Controle Tecnológico (ensaios Marshall, FWD, IRI, resistência à compressão fck);
- Relatórios Trimestrais de Monitoramento Ambiental (PBA) e Segurança Viária;
- Modelo Federado BIM As-Built em formato IFC 4.3 entregue na conclusão de cada subtrecho;
- Relatório Final de Encerramento e Termo de Recebimento Definitivo (TRD).

2. EQUIPE CHAVE MÍNIMA EXIGIDA
2.1 Coordenador Geral (P01): Engenheiro Civil com mínimo de 12 anos de formado e experiência comprovada em coordenação de supervisão rodoviária de pelo menos 2 contratos DNIT ou concessionárias federais (dedicação 50% presencial).
2.2 Engenheiro Residente Sênior (P02): Engenheiro Civil com mínimo de 8 anos de formado e experiência em terraplenagem e pavimentação asfáltica (dedicação 100% integral em campo).
2.3 Engenheiro Especialista em Pavimentação e Controle Tecnológico (P03): mínimo de 8 anos de experiência em misturas betuminosas usinadas a quente (CBUQ) e ensaios laboratoriais (dedicação 100%).
2.4 Engenheiro Especialista em Estruturas / OAE (P04): mínimo de 10 anos de experiência em pontes e viadutos em concreto protendido (dedicação 50%).
2.5 Engenheiro Ambiental / Segurança do Trabalho (P05): mínimo de 6 anos de atuação em licenciamento rodoviário IBAMA/DNIT (dedicação 50%).
2.6 Equipe de Apoio de Campo: 04 Tecnólogos/Inspetores de Obra, 02 Técnicos de Laboratório de Solos/Asfalto, 01 Equipe de Topografia completa com GNSS RTK e Drone fotogramétrico.

3. REQUISITOS DE TECNOLOGIA E CONTROLE
Uso obrigatório de sistema web de Diário de Obras Digital georreferenciado, com sincronização diária de fotografias com coordenadas UTM e integração ao sistema SUPRA/DNIT.`;

const EDITAL_DRENAGEM_TEXT = `EDITAL DE LICITAÇÃO — CONCORRÊNCIA PÚBLICA Nº 019/2026 — SEINFRA CURITIBA/PR
REGIME: CONTRATAÇÃO INTEGRADA — TÉCNICA E PREÇO (60% TÉCNICA / 40% PREÇO)

1. OBJETO
Elaboração de Estudos Hidrológicos, Projeto Básico, Projeto Executivo em BIM e Planos de Operação para o Sistema de Macrodrenagem e Reservatórios de Detenção da Bacia do Rio Belém (Trecho Sul).

2. CRITÉRIOS DE PONTUAÇÃO TÉCNICA (100 PONTOS)
- Compreensão da Bacia e Diagnóstico Hidráulico (SWMM / HEC-RAS 2D): até 25 pontos;
- Metodologia de Modelagem Hidrodinâmica e Integração BIM (LOD 350): até 35 pontos;
- Plano de Gestão de Interferências Urbanas e Desapropriações: até 15 pontos;
- Experiência da Equipe Técnica Sênior (Hidrologia, Geotecnia, Estruturas): até 25 pontos.
Nota mínima de classificação técnica: 75 pontos.

3. HABILITAÇÃO TÉCNICA
Exigência de CAT comprovando elaboração de projeto executivo de macrodrenagem urbana com bacia contribuinte mínima de 12 km² e dimensionamento de reservatório de amortecimento com volume útil mínimo de 45.000 m³.`;

const TR_DRENAGEM_TEXT = `TERMO DE REFERÊNCIA — MACRODRENAGEM BACIA DO RIO BELÉM

1. EQUIPE TÉCNICA MÍNIMA
- 01 Coordenador de Projetos (Eng. Civil / Sanitarista, 10 anos experiência);
- 01 Especialista Sênior em Hidrologia e Modelagem 2D (HEC-RAS / PCSWMM, 8 anos);
- 01 Engenheiro Geotécnico (contenção de margens e estacas prancha, 8 anos);
- 01 Coordenador BIM (Civil 3D / Revit / InfraWorks, 5 anos);
- 01 Especialista em Orçamento SINAPI/SICRO e Cronograma.

2. PRAZOS E MARCOS CONTRATUAIS (14 MESES)
- Mês 2: Levantamento Planialtimétrico Cadastral e Batimetria + Estudos Hidrológicos;
- Mês 6: Projeto Básico Consolidado e Estudo de Alternativas de Reservatórios;
- Mês 11: Projeto Executivo Completo, Modelos BIM Federados (IFC) e Compatibilização;
- Mês 14: Orçamento Executivo, Memórias de Cálculo, Caderno de Encargos e Manual de O&M.`;

const EDITAL_OAE_TEXT = `EDITAL Nº 108/2026 — DER/SP — PROJETO EXECUTIVO DE OBRAS DE ARTE ESPECIAIS
MODALIDADE: TÉCNICA E PREÇO (70% TÉCNICA / 30% PREÇO)

1. OBJETO
Elaboração de Projeto Executivo de Reabilitação Estrutural, Reforço e Alargamento de 14 Pontes e Viadutos no Corredor Rodoviário SP-270 / SP-280.

2. PONTUAÇÃO TÉCNICA (100 PONTOS)
- Inspeção Especial e Diagnóstico Patológico (ensaios não destrutivos): 30 pontos;
- Metodologia de Reforço Estrutural (fibra de carbono, protensão externa e macaqueamento): 35 pontos;
- Equipe Chave e Acervo em OAEs de grande porte: 35 pontos.

3. PRAZO GLOBAL: 12 meses. Valor de referência: R$ 9.720.000,00.`;

const TR_OAE_TEXT = `TERMO DE REFERÊNCIA — REABILITAÇÃO DE 14 OAEs (DER/SP)

1. ENTREGÁVEIS OBRIGATÓRIOS
- Laudos de Inspeção Especial segundo NBR 9452:2023 para todas as 14 estruturas;
- Ensaios de esclerometria, pacometria, carbonatação e extração de testemunhos;
- Modelagem estrutural em elementos finitos (CSI Bridge / RM Bridge) com verificação de trem-tipo TB-450;
- Projeto Executivo de recuperação, reforço, substituição de aparelhos de apoio de neoprene fretado e juntas de dilatação;
- Plano de Desvio de Tráfego e Faseamento Construtivo sem interrupção total da pista.

2. EQUIPE MÍNIMA EXIGIDA
- 01 Coordenador Estrutural Sênior (15 anos de experiência em OAE);
- 02 Engenheiros Calculistas Plenos (concreto protendido e aço);
- 01 Especialista em Patologia das Construções;
- 01 Especialista em Fundações e Geotecnia.`;

const EDITAL_SANEAMENTO_TEXT = `EDITAL Nº 007/2026 — SABESP / GERENCIAMENTO DE OBRAS DE SANEAMENTO
1. OBJETO: Apoio ao Gerenciamento, Planejamento PMO e Controle de Qualidade do Programa de Ampliação de Estações de Tratamento de Esgoto (ETE) na Região Metropolitana.
2. PONTUAÇÃO TÉCNICA: 100 pontos (Metodologia PMO/EVM: 40 pts; Experiência em ETE >= 500 L/s: 30 pts; Equipe Chave: 30 pts).
3. PRAZO CONTRATUAL: 36 meses. Exige certificação ISO 9001 e plano de segurança NR-18/NR-33.`;

const TR_SANEAMENTO_TEXT = `TERMO DE REFERÊNCIA — PMO E GERENCIAMENTO DE ETEs
1. EQUIPE MÍNIMA: Gerente de Contrato PMO (12 anos + certificação PMP desejável), Eng. Sanitarista Sênior (processos biológicos MBBR/Lodos Ativados), Eng. Eletromecânico (automação e SCADA), Eng. de Planejamento Primavera P6.
2. ENTREGÁVEIS: Baseline integrado no Primavera P6, Painel Power BI semanal de Valor Agregado (CPI/SPI), Relatório Mensal Executivo e Comissionamento Assistido.`;

export function createInitialBoardState(): BoardState {
  const now = new Date().toISOString();

  return {
    version: 1,
    boardId: 'board-licitacoes-2026',
    boardTitle: 'Licitações & Propostas Técnicas 2026',
    boardSubtitle: 'Pipeline de Engenharia Consultiva, Consórcios & Editais Públicos',
    updatedAt: now,
    members: INITIAL_ENGINEERS,
    columns: [
      {
        id: 'col-backlog',
        title: 'Backlog / Editais Novos',
        order: 0,
        accentColor: '#38BDF8',
      },
      {
        id: 'col-analise',
        title: 'Análise Técnica & Metodologia',
        order: 1,
        accentColor: '#3B82F6',
      },
      {
        id: 'col-revisao',
        title: 'Revisão & Orçamento Técnico',
        order: 2,
        accentColor: '#F59E0B',
      },
      {
        id: 'col-protocolo',
        title: 'Pronto para Protocolo',
        order: 3,
        accentColor: '#10B981',
      },
    ],
    cards: [
      {
        id: 'card-br116',
        columnId: 'col-analise',
        order: 0,
        code: 'ED-2026-042',
        title: 'Supervisão e Controle Tecnológico — Duplicação BR-116/MG (Lote 04)',
        consortium: 'Consórcio Infraestrutura Brasil',
        status: 'Em Produção',
        assigneeId: 'eng-ricardo',
        dueDate: getRelativeIsoDate(3),
        disciplines: ['Supervisão Rodoviária', 'Pavimentação', 'OAE / Pontes'],
        description:
          '## Escopo Estratégico da Proposta Técnica\n\nConcorrência Eletrônica DNIT nº 042/2026 (70% Técnica / 30% Preço) para supervisão de 68,4 km de duplicação e restauração.\n\n- **Diferencial técnico:** Integração de levantamento por VANT/LiDAR com gêmeo digital BIM 4D e portal de controle tecnológico em tempo real.\n- **Ponto de atenção:** Garantir comprovação de CAT para OAE com vão livre >= 30 m e equipe residente em Governador Valadares.',
        edital: {
          id: 'doc-br116-edital',
          type: 'edital',
          fileName: 'Edital_DNIT_042_2026_BR116_Lote04.pdf',
          fileSize: 4820410,
          uploadedAt: now,
          pageCount: 94,
          extractedText: EDITAL_BR116_TEXT,
          isSample: true,
        },
        termoReferencia: {
          id: 'doc-br116-tr',
          type: 'tr',
          fileName: 'Anexo_I_Termo_Referencia_BR116_MG.pdf',
          fileSize: 2914200,
          uploadedAt: now,
          pageCount: 58,
          extractedText: TR_BR116_TEXT,
          isSample: true,
        },
        attachments: [
          {
            id: 'doc-br116-anexo1',
            type: 'anexo',
            fileName: 'Matriz_Riscos_e_Cronograma_Base.pdf',
            fileSize: 842100,
            uploadedAt: now,
            pageCount: 14,
            extractedText:
              'Anexo complementar: Matriz de riscos de interferências de concessionárias e faixa de domínio na BR-116/MG.',
            isSample: true,
          },
        ],
        checklists: [
          {
            id: 'chk-br116-1',
            title: 'Equipe Chave & Acervo (CAT)',
            items: [
              { id: 'ci-1', text: 'Validar CAT do Coordenador Geral (>= 12 anos)', completed: true },
              { id: 'ci-2', text: 'Anexar atestado de OAE com vão >= 30 m', completed: true },
              { id: 'ci-3', text: 'Coletar termos de compromisso da Equipe Chave', completed: true },
              { id: 'ci-4', text: 'Conferir registros ativos no CREA-MG', completed: false },
            ],
          },
          {
            id: 'chk-br116-2',
            title: 'Plano de Trabalho & Metodologia Executiva',
            items: [
              { id: 'ci-5', text: 'Diagnóstico do trecho (km 412 ao km 480) com fotos', completed: true },
              { id: 'ci-6', text: 'Fluxograma de controle tecnológico CBUQ/FWD', completed: false },
              { id: 'ci-7', text: 'Cronograma físico de mobilização (15 dias)', completed: false },
            ],
          },
        ],
        comments: [
          {
            id: 'cmt-1',
            authorId: 'eng-ricardo',
            text: 'Visita técnica concluída entre Governador Valadares e Tarumirim. Identificamos 3 pontos críticos de drenagem profunda para destacar no Conhecimento do Problema (20 pts).',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
          },
          {
            id: 'cmt-2',
            authorId: 'eng-mariana',
            text: 'Consórcio validado com 60% líder e 40% parceira. Atenção à garantia de proposta de 1% (R$ 184,5 mil) até quinta-feira.',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          },
        ],
        aiChat: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'card-drenagem',
        columnId: 'col-backlog',
        order: 0,
        code: 'ED-2026-019',
        title: 'Projeto Executivo em BIM — Macrodrenagem da Bacia do Rio Belém',
        consortium: 'Engenharia Horizonte S.A.',
        status: 'Recebido',
        assigneeId: 'eng-camila',
        dueDate: getRelativeIsoDate(11),
        disciplines: ['Drenagem Urbana', 'Projeto Executivo', 'BIM / Infraestrutura'],
        description:
          '## Resumo do Edital SEINFRA Curitiba\n\nContratação de estudos hidrológicos, modelagem hidrodinâmica 2D (HEC-RAS/PCSWMM) e Projeto Executivo em BIM LOD 350 para reservatórios de detenção.\n\n- **Nota técnica mínima:** 75 pontos.\n- **Requisito crítico:** Acervo de bacia >= 12 km² e reservatório >= 45.000 m³.',
        edital: {
          id: 'doc-dren-edital',
          type: 'edital',
          fileName: 'Edital_SEINFRA_019_2026_Rio_Belem.pdf',
          fileSize: 3412000,
          uploadedAt: now,
          pageCount: 72,
          extractedText: EDITAL_DRENAGEM_TEXT,
          isSample: true,
        },
        termoReferencia: {
          id: 'doc-dren-tr',
          type: 'tr',
          fileName: 'TR_Macrodrenagem_Bacia_Rio_Belem.pdf',
          fileSize: 2184000,
          uploadedAt: now,
          pageCount: 44,
          extractedText: TR_DRENAGEM_TEXT,
          isSample: true,
        },
        attachments: [],
        checklists: [
          {
            id: 'chk-dren-1',
            title: 'Análise Preliminar de Aderência',
            items: [
              { id: 'cd-1', text: 'Levantar atestados de reservatórios >= 45.000 m³', completed: true },
              { id: 'cd-2', text: 'Definir arquitetura de modelagem HEC-RAS 2D', completed: false },
              { id: 'cd-3', text: 'Validar cronograma de 14 meses com diretoria', completed: false },
            ],
          },
        ],
        comments: [
          {
            id: 'cmt-3',
            authorId: 'eng-camila',
            text: 'Edital publicado hoje. Já subi o PDF do Edital e do TR para conferirmos os critérios de pontuação de BIM LOD 350.',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(),
          },
        ],
        aiChat: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'card-geotecnia',
        columnId: 'col-backlog',
        order: 1,
        code: 'ED-2026-063',
        title: 'Estudos Geotécnicos e Contenção de Encostas — Serra da Mantiqueira',
        consortium: 'Geotec Projetos & Consultoria',
        status: 'Recebido',
        assigneeId: 'eng-felipe',
        dueDate: getRelativeIsoDate(16),
        disciplines: ['Geotecnia', 'Projeto Executivo', 'Meio Ambiente'],
        description:
          '## Escopo Inicial\n\nMapeamento geológico-geotécnico de 22 taludes críticos, ensaios SPT/rotativa e projeto executivo de cortinas atirantadas e solo grampeado.\n\nAguardando publicação da retificação do Anexo II (planilha de sondagens).',
        edital: null,
        termoReferencia: null,
        attachments: [],
        checklists: [
          {
            id: 'chk-geo-1',
            title: 'Levantamento de Documentos',
            items: [
              { id: 'cg-1', text: 'Baixar Edital retificado no portal de compras', completed: false },
              { id: 'cg-2', text: 'Consultar disponibilidade de sondagem rotativa', completed: true },
            ],
          },
        ],
        comments: [],
        aiChat: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'card-oae',
        columnId: 'col-revisao',
        order: 0,
        code: 'ED-2026-108',
        title: 'Projeto Executivo de Reabilitação e Reforço de 14 OAEs — DER/SP',
        consortium: 'Consórcio Via Sul Engenharia',
        status: 'Em Produção',
        assigneeId: 'eng-eduardo',
        dueDate: getRelativeIsoDate(2),
        disciplines: ['OAE / Pontes', 'Projeto Executivo', 'BIM / Infraestrutura'],
        description:
          '## Revisão Final de Metodologia & Orçamento\n\nProposta técnica para inspeção especial (NBR 9452:2023) e reforço estrutural de 14 pontes e viadutos nas rodovias SP-270 e SP-280.\n\n- Modelagem em CSI Bridge (TB-450) e detalhamento de macaqueamento com manutenção parcial do tráfego.',
        edital: {
          id: 'doc-oae-edital',
          type: 'edital',
          fileName: 'Edital_DERSP_108_2026_14_OAEs.pdf',
          fileSize: 3890120,
          uploadedAt: now,
          pageCount: 81,
          extractedText: EDITAL_OAE_TEXT,
          isSample: true,
        },
        termoReferencia: {
          id: 'doc-oae-tr',
          type: 'tr',
          fileName: 'TR_Reabilitacao_Estrutural_14_OAEs.pdf',
          fileSize: 2540300,
          uploadedAt: now,
          pageCount: 49,
          extractedText: TR_OAE_TEXT,
          isSample: true,
        },
        attachments: [],
        checklists: [
          {
            id: 'chk-oae-1',
            title: 'Revisão Técnica e Orçamentária',
            items: [
              { id: 'co-1', text: 'Revisar memória de metodologia NBR 9452:2023', completed: true },
              { id: 'co-2', text: 'Conferir histograma de mão de obra e encargos', completed: true },
              { id: 'co-3', text: 'Validar BDI diferenciado para ensaios especiais', completed: true },
              { id: 'co-4', text: 'Revisão ortográfica e diagramação final PDF/A', completed: false },
            ],
          },
        ],
        comments: [
          {
            id: 'cmt-4',
            authorId: 'eng-eduardo',
            text: 'Capítulo de reforço com fibra de carbono e protensão externa finalizado. Enviado para Mariana fechar a conferência da planilha de preços.',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
          },
        ],
        aiChat: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'card-saneamento',
        columnId: 'col-protocolo',
        order: 0,
        code: 'ED-2026-007',
        title: 'Gerenciamento PMO e Comissionamento de ETEs — Região Metropolitana',
        consortium: 'Consórcio Águas Claras Eng.',
        status: 'Finalizado',
        assigneeId: 'eng-mariana',
        dueDate: getRelativeIsoDate(5),
        disciplines: ['Saneamento Básico', 'Gerenciamento de Obras'],
        description:
          '## Proposta Técnica & Comercial Consolidada\n\nVolumes 1 (Habilitação), 2 (Proposta Técnica) e 3 (Proposta Comercial) assinados digitalmente com certificado e-CNPJ A3 e prontos para upload no portal.',
        edital: {
          id: 'doc-san-edital',
          type: 'edital',
          fileName: 'Edital_SABESP_007_2026_PMO_ETE.pdf',
          fileSize: 2950000,
          uploadedAt: now,
          pageCount: 64,
          extractedText: EDITAL_SANEAMENTO_TEXT,
          isSample: true,
        },
        termoReferencia: {
          id: 'doc-san-tr',
          type: 'tr',
          fileName: 'TR_Gerenciamento_PMO_ETEs.pdf',
          fileSize: 1870400,
          uploadedAt: now,
          pageCount: 37,
          extractedText: TR_SANEAMENTO_TEXT,
          isSample: true,
        },
        attachments: [],
        checklists: [
          {
            id: 'chk-san-1',
            title: 'Checklist de Protocolo',
            items: [
              { id: 'cs-1', text: 'Assinatura digital ICP-Brasil em todos os volumes', completed: true },
              { id: 'cs-2', text: 'Conferência de certidões negativas (CND/FGTS/CREA)', completed: true },
              { id: 'cs-3', text: 'Upload de validação no ambiente de protocolo', completed: true },
            ],
          },
        ],
        comments: [
          {
            id: 'cmt-5',
            authorId: 'eng-mariana',
            text: 'Tudo conferido e assinado. Protocolo agendado para amanhã às 09h30.',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
          },
        ],
        aiChat: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

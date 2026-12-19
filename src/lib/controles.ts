// Medidas de segurança dos sistemas (art. 46 da LGPD), usando como referência técnica
// os 93 controles do Anexo A da ABNT NBR ISO/IEC 27001:2022. Os títulos aqui são resumos
// próprios; o texto integral da norma não é reproduzido.
//
// Cada controle aponta o dispositivo da LGPD que ajuda a cumprir. O padrão é o art. 46
// (medidas de segurança, técnicas e administrativas).

export type SituacaoControle = "atende" | "parcial" | "nao" | "na";

export interface AvaliacaoControle {
  /** null = descrição importada que ainda precisa ser classificada */
  situacao: SituacaoControle | null;
  descricao?: string;
}

export type Controles = Record<string, AvaliacaoControle>;

export interface Controle {
  codigo: string;
  titulo: string;
  lgpd: string;
}

export const TEMAS = [
  { id: "5", nome: "Organizacionais" },
  { id: "6", nome: "Pessoas" },
  { id: "7", nome: "Físicos" },
  { id: "8", nome: "Tecnológicos" },
] as const;

const c = (codigo: string, titulo: string, lgpd = "Art. 46"): Controle => ({ codigo, titulo, lgpd });

export const CONTROLES: Controle[] = [
  c("5.1", "Políticas de segurança da informação", "Arts. 46 e 50"),
  c("5.2", "Papéis e responsabilidades de segurança"),
  c("5.3", "Segregação de funções"),
  c("5.4", "Responsabilidades da direção", "Arts. 46 e 50"),
  c("5.5", "Contato com autoridades", "Arts. 46 e 48"),
  c("5.6", "Contato com grupos especializados"),
  c("5.7", "Inteligência de ameaças"),
  c("5.8", "Segurança em projetos", "Art. 46, § 2º"),
  c("5.9", "Inventário de informações e ativos", "Arts. 37 e 46"),
  c("5.10", "Uso aceitável de informações e ativos"),
  c("5.11", "Devolução de ativos"),
  c("5.12", "Classificação da informação", "Arts. 5º, II, e 46"),
  c("5.13", "Rotulagem da informação"),
  c("5.14", "Transferência de informações", "Arts. 5º, XVI, e 46"),
  c("5.15", "Controle de acesso"),
  c("5.16", "Gestão de identidades"),
  c("5.17", "Informações de autenticação"),
  c("5.18", "Direitos de acesso"),
  c("5.19", "Segurança na relação com fornecedores", "Arts. 39 e 46"),
  c("5.20", "Segurança nos contratos com fornecedores", "Arts. 39 e 46"),
  c("5.21", "Segurança na cadeia de fornecimento de TIC", "Arts. 39 e 46"),
  c("5.22", "Monitoramento dos serviços de fornecedores", "Arts. 39 e 46"),
  c("5.23", "Segurança no uso de serviços em nuvem", "Arts. 33, 39 e 46"),
  c("5.24", "Preparação para gestão de incidentes", "Arts. 46 e 48"),
  c("5.25", "Avaliação de eventos de segurança", "Arts. 46 e 48"),
  c("5.26", "Resposta a incidentes", "Arts. 46 e 48"),
  c("5.27", "Aprendizado com incidentes", "Arts. 46 e 48"),
  c("5.28", "Coleta de evidências", "Arts. 46 e 48"),
  c("5.29", "Segurança durante interrupções"),
  c("5.30", "Prontidão de TIC para continuidade"),
  c("5.31", "Requisitos legais, regulatórios e contratuais", "Art. 50"),
  c("5.32", "Direitos de propriedade intelectual"),
  c("5.33", "Proteção de registros", "Arts. 16 e 46"),
  c("5.34", "Privacidade e proteção de dados pessoais", "Arts. 46 a 49"),
  c("5.35", "Revisão independente da segurança", "Art. 50"),
  c("5.36", "Conformidade com políticas e normas", "Art. 50"),
  c("5.37", "Procedimentos operacionais documentados"),
  c("6.1", "Verificação de antecedentes na contratação"),
  c("6.2", "Termos e condições de contratação", "Arts. 46 e 47"),
  c("6.3", "Conscientização e treinamento", "Art. 50, § 2º, I, g"),
  c("6.4", "Processo disciplinar"),
  c("6.5", "Responsabilidades após desligamento ou mudança"),
  c("6.6", "Acordos de confidencialidade", "Arts. 46 e 47"),
  c("6.7", "Trabalho remoto"),
  c("6.8", "Relato de eventos de segurança", "Arts. 46 e 48"),
  c("7.1", "Perímetros de segurança física"),
  c("7.2", "Controle de entrada física"),
  c("7.3", "Segurança de escritórios e instalações"),
  c("7.4", "Monitoramento da segurança física"),
  c("7.5", "Proteção contra ameaças físicas e ambientais"),
  c("7.6", "Trabalho em áreas seguras"),
  c("7.7", "Mesa limpa e tela limpa"),
  c("7.8", "Localização e proteção de equipamentos"),
  c("7.9", "Segurança de ativos fora das instalações"),
  c("7.10", "Mídias de armazenamento"),
  c("7.11", "Serviços de infraestrutura (energia, climatização)"),
  c("7.12", "Segurança do cabeamento"),
  c("7.13", "Manutenção de equipamentos"),
  c("7.14", "Descarte ou reutilização segura de equipamentos", "Arts. 16 e 46"),
  c("8.1", "Dispositivos de usuário final"),
  c("8.2", "Acesso privilegiado"),
  c("8.3", "Restrição de acesso à informação"),
  c("8.4", "Acesso ao código-fonte"),
  c("8.5", "Autenticação segura"),
  c("8.6", "Gestão de capacidade"),
  c("8.7", "Proteção contra malware"),
  c("8.8", "Gestão de vulnerabilidades técnicas"),
  c("8.9", "Gestão de configuração"),
  c("8.10", "Eliminação de informações", "Arts. 16 e 46"),
  c("8.11", "Mascaramento de dados", "Arts. 12, 13 e 46"),
  c("8.12", "Prevenção de vazamento de dados", "Arts. 46 e 48"),
  c("8.13", "Cópias de segurança (backup)"),
  c("8.14", "Redundância de recursos de processamento"),
  c("8.15", "Registro de eventos (logs)"),
  c("8.16", "Monitoramento de atividades"),
  c("8.17", "Sincronização de relógios"),
  c("8.18", "Uso de utilitários privilegiados"),
  c("8.19", "Instalação de software em sistemas"),
  c("8.20", "Segurança de redes"),
  c("8.21", "Segurança dos serviços de rede"),
  c("8.22", "Segregação de redes"),
  c("8.23", "Filtragem web"),
  c("8.24", "Uso de criptografia"),
  c("8.25", "Ciclo de desenvolvimento seguro", "Art. 46, § 2º"),
  c("8.26", "Requisitos de segurança de aplicações", "Art. 46, § 2º"),
  c("8.27", "Arquitetura de sistemas seguros", "Art. 46, § 2º"),
  c("8.28", "Codificação segura", "Art. 46, § 2º"),
  c("8.29", "Testes de segurança no desenvolvimento", "Art. 46, § 2º"),
  c("8.30", "Desenvolvimento terceirizado", "Arts. 39 e 46"),
  c("8.31", "Separação de ambientes (desenvolvimento, teste, produção)"),
  c("8.32", "Gestão de mudanças"),
  c("8.33", "Dados usados em testes", "Arts. 12 e 46"),
  c("8.34", "Proteção de sistemas durante auditorias"),
];

/** Controles que a avaliação de sistemas usa por padrão (os demais são da organização como um todo ou do desenvolvimento). */
const FORA_DO_PADRAO = new Set(["7.7", "7.9", "7.10", "7.14", "8.1", "8.4", "8.10", "8.25", "8.26", "8.27", "8.28", "8.29", "8.30", "8.31", "8.33", "8.34"]);
export const padraoParaSistema = (codigo: string) => !FORA_DO_PADRAO.has(codigo);

/** "7.01" → "7.1" */
export function normalizarCodigo(codigo: string) {
  const m = /^(\d+)\.(\d+)$/.exec(codigo.trim());
  return m ? `${Number(m[1])}.${Number(m[2])}` : codigo.trim();
}

export const ROTULO_SITUACAO: Record<SituacaoControle, string> = {
  atende: "Atende",
  parcial: "Em parte",
  nao: "Não atende",
  na: "Não se aplica",
};

/** Classifica, quando dá para ter certeza, o texto que a planilha traz para o controle. */
export function classificarDescricao(texto: string): SituacaoControle | null {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\.$/, "");
  if (["n/a", "na", "nao se aplica", "nao aplicavel"].includes(t)) return "na";
  if (["sim", "atende", "ok"].includes(t)) return "atende";
  if (/^(nao tem|nao ha|nao existe|nada especifico|ainda nao)/.test(t) || /(mas|porem) nao (esta|estao) (usando|configurad)/.test(t)) return "nao";
  return null;
}

export interface ResumoControles {
  atende: number;
  parcial: number;
  nao: number;
  na: number;
  aClassificar: number;
  /** % de atendimento entre os controles classificados que se aplicam (em parte vale metade) */
  indice: number | null;
}

export function resumirControles(controles: Controles | null | undefined): ResumoControles {
  const r = { atende: 0, parcial: 0, nao: 0, na: 0, aClassificar: 0 };
  for (const v of Object.values(controles ?? {})) {
    if (v.situacao) r[v.situacao]++;
    else if (v.descricao) r.aClassificar++;
  }
  const base = r.atende + r.parcial + r.nao;
  return { ...r, indice: base ? Math.round(((r.atende + r.parcial / 2) / base) * 100) : null };
}

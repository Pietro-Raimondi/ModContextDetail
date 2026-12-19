import type { ChiaveConversazione } from '../types'

// Tutti i testi del pannello, in inglese e in italiano. La lingua si sceglie con l'opzione "language".

export type Lingua = 'en' | 'it'

export type Testi = {
  titolo: string
  descrizioneComando: string
  aperto: string
  nonVisibile: (motivo: string) => string
  senzaDettaglio: string
  nessunDato: string
  datiNonDisponibili: (errore: string) => string
  aggiornamentoFallito: (errore: string) => string
  aggiorna: string
  stime: string
  comeAprire: string
  schede: { contesto: string; agenti: string; categoria: string; server: string; skill: string; conversazione: string; memoria: string }
  occupato: string
  nessunAgente: string
  agenteInAttesa: string
  liberoRiserva: (libero: string, riserva: string) => string
  colonneServer: [string, string, string]
  nessunMcp: string
  inAttesa: string
  nessunaSkill: string
  inElenco: (incluse: number, totali: number, token: string) => string
  conversazioneVuota: string
  nessunaMemoria: string
  categorie: Record<string, string>
  origini: Record<string, string>
  conversazione: Record<ChiaveConversazione, string>
}

const en: Testi = {
  titolo: 'Context',
  descrizioneComando: 'Show what is taking up the context',
  aperto: 'Context panel opened.',
  nonVisibile: motivo => `The panel is not visible: ${motivo}`,
  senzaDettaglio: 'breakdown not available',
  nessunDato: 'No data yet.',
  datiNonDisponibili: errore => `Data not available: ${errore}`,
  aggiornamentoFallito: errore => `Refresh failed: ${errore}`,
  aggiorna: 'Refresh',
  stime: 'Local estimates, they use no tokens.',
  comeAprire: 'Click a title to open or close it.',
  schede: {
    contesto: 'Context',
    agenti: 'Agents at work',
    categoria: 'By category',
    server: 'MCP servers',
    skill: 'Skills',
    conversazione: 'Conversation',
    memoria: 'Memory files',
  },
  occupato: 'used',
  nessunAgente: 'No agents at work.',
  agenteInAttesa: 'waiting',
  liberoRiserva: (libero, riserva) => `free ${libero} · buffer ${riserva}`,
  colonneServer: ['token', 'loaded', 'deferred'],
  nessunMcp: 'No MCP tools.',
  inAttesa: 'Deferred: they take no space.',
  nessunaSkill: 'No skills used yet.',
  inElenco: (incluse, totali, token) => `Listed: ${incluse} of ${totali} · ${token} tokens`,
  conversazioneVuota: 'Nothing to show yet.',
  nessunaMemoria: 'No memory files.',
  categorie: {
    system_prompt: 'System prompt',
    system_tools: 'System tools',
    mcp_tools: 'MCP tools',
    mcp_instructions: 'MCP instructions',
    custom_agents: 'Custom agents',
    memory_files: 'Memory files',
    skills: 'Skills',
    messages: 'Messages',
    autocompact_buffer: 'Autocompact buffer',
    compact_buffer: 'Compact buffer',
    free_space: 'Free space',
  },
  origini: { Project: 'Project', User: 'User', Local: 'Local', Managed: 'Managed', AutoMem: 'Auto memory' },
  conversazione: {
    risultati: 'Tool results',
    chiamate: 'Tool calls',
    risposte: "Claude's replies",
    messaggi: 'Your messages',
    allegati: 'Attachments',
    sistema: 'System context',
    nonAttribuito: 'Unattributed',
  },
}

const it: Testi = {
  titolo: 'Contesto',
  descrizioneComando: 'Mostra cosa sta occupando il contesto',
  aperto: 'Pannello del contesto aperto.',
  nonVisibile: motivo => `Il pannello non si vede: ${motivo}`,
  senzaDettaglio: 'dettaglio non disponibile',
  nessunDato: 'Nessun dato ancora.',
  datiNonDisponibili: errore => `Dati non disponibili: ${errore}`,
  aggiornamentoFallito: errore => `Aggiornamento non riuscito: ${errore}`,
  aggiorna: 'Aggiorna',
  stime: 'Stime locali, non consumano token.',
  comeAprire: 'Clic su un titolo per aprire o chiudere.',
  schede: {
    contesto: 'Contesto',
    agenti: 'Agenti al lavoro',
    categoria: 'Per categoria',
    server: 'Server MCP',
    skill: 'Skill',
    conversazione: 'Conversazione',
    memoria: 'File di memoria',
  },
  occupato: 'occupato',
  nessunAgente: 'Nessun agente al lavoro.',
  agenteInAttesa: 'in attesa',
  liberoRiserva: (libero, riserva) => `libero ${libero} · riserva ${riserva}`,
  colonneServer: ['token', 'attivi', 'attesa'],
  nessunMcp: 'Nessuno strumento MCP.',
  inAttesa: 'In attesa: non occupano spazio.',
  nessunaSkill: 'Nessuna skill usata finora.',
  inElenco: (incluse, totali, token) => `In elenco: ${incluse} di ${totali} · ${token} token`,
  conversazioneVuota: 'Ancora niente da mostrare.',
  nessunaMemoria: 'Nessun file di memoria.',
  categorie: {
    system_prompt: 'Istruzioni di sistema',
    system_tools: 'Strumenti',
    mcp_tools: 'Strumenti MCP',
    mcp_instructions: 'Istruzioni MCP',
    custom_agents: 'Agenti',
    memory_files: 'Memoria',
    skills: 'Skill',
    messages: 'Conversazione',
    autocompact_buffer: 'Riserva compattazione',
    compact_buffer: 'Riserva compattazione',
    free_space: 'Spazio libero',
  },
  origini: { Project: 'Progetto', User: 'Utente', Local: 'Locale', Managed: 'Gestito', AutoMem: 'Memoria auto' },
  conversazione: {
    risultati: 'Risultati degli strumenti',
    chiamate: 'Chiamate agli strumenti',
    risposte: 'Risposte di Claude',
    messaggi: 'I tuoi messaggi',
    allegati: 'Allegati',
    sistema: 'Contesto di sistema',
    nonAttribuito: 'Non attribuito',
  },
}

export const testi = (lingua: unknown): Testi => (lingua === 'it' ? it : en)

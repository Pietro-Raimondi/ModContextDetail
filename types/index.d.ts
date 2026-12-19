// I nomi da mostrare si traducono al disegno: qui restano le chiavi, così un cambio di lingua vale subito.

export type Riga = { id: string | null; nome: string; token: number; tipo: 'usato' | 'libero' | 'riserva'; colore: string }

export type ServerMcp = { nome: string; token: number; attivi: number; inAttesa: number }

export type ChiaveConversazione =
  | 'risultati'
  | 'chiamate'
  | 'risposte'
  | 'messaggi'
  | 'allegati'
  | 'sistema'
  | 'nonAttribuito'

export type Voce = { chiave: ChiaveConversazione; token: number }

export type FileMemoria = { origine: string; percorso: string; token: number }

export type SkillUsata = { nome: string; volte: number; token: number }

export type Sezione = 'contesto' | 'agenti' | 'categoria' | 'server' | 'skill' | 'conversazione' | 'memoria'

export type Agente = {
  id: string
  descrizione: string
  tipo: string
  modello: string | null
  inAttesa: boolean
  secondi: number
  token: number
}

export type Fotografia = {
  elenco: { incluse: number; totali: number; token: number } | null
  totale: number
  finestra: number
  percento: number
  categorie: Riga[]
  server: ServerMcp[]
  conversazione: Voce[]
  memoria: FileMemoria[]
}

export type Stato = { foto: Fotografia | null; errore: string | null }

declare module 'claude-code' {
  interface PluginState {
    contesto: { stato: Shaped<Stato>; usate: Shaped<SkillUsata[]>; agenti: Shaped<Agente[]>; chiuse: Shaped<Sezione[]>
      versione: Shaped<string | null>
    }
  }
}

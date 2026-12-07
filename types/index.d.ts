export type Riga = { nome: string; token: number; tipo: 'usato' | 'libero' | 'riserva'; colore: string }

export type ServerMcp = { nome: string; token: number; attivi: number; inAttesa: number }

export type Voce = { nome: string; token: number }

export type SkillUsata = { nome: string; volte: number; token: number }

export type Fotografia = {
  elenco: { incluse: number; totali: number; token: number } | null
  totale: number
  finestra: number
  percento: number
  categorie: Riga[]
  server: ServerMcp[]
  conversazione: Voce[]
  memoria: Voce[]
}

export type Stato = { foto: Fotografia | null; errore: string | null }

declare module 'claude-code' {
  interface PluginState {
    contesto: { stato: Shaped<Stato>; usate: Shaped<SkillUsata[]> }
  }
}

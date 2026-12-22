import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionContextBreakdown } from 'claude-code'

import type { Agente, Fotografia, Riga, Sezione, ServerMcp, SkillUsata, Stato, Voce } from '../types'
import { testi, type Testi } from './testi'

const PANNELLO = 'contesto'
// Il motivo d'errore salvato quando manca il dettaglio: si traduce al disegno.
const SENZA_DETTAGLIO = 'senza-dettaglio'
const LARGHEZZA = 48
// Nessuno sfondo proprio: il pannello mostra quello del terminale, qualunque sia.
const SFONDO = 'transparent'
// Ogni quanto si rilegge l'elenco degli agenti.
const PASSO_AGENTI = 2_000

const stato = atom({ plugin: 'contesto', key: 'stato' } as const, { foto: null, errore: null } as Stato, {
  shape: 'stato-4',
})

// Le skill il cui testo è stato caricato in questa sessione.
const usate = atom({ plugin: 'contesto', key: 'usate' } as const, [] as SkillUsata[], { shape: 'usate-1' })

// Gli agenti al lavoro adesso: non quelli finiti, né i compagni di squadra fermi.
const agenti = atom({ plugin: 'contesto', key: 'agenti' } as const, [] as Agente[], { shape: 'agenti-1' })

// Le sezioni chiuse: ogni sessione nuova riparte con tutte aperte.
const chiuse = atom({ plugin: 'contesto', key: 'chiuse' } as const, [] as Sezione[], { shape: 'chiuse-1' })

const versione = atom({ plugin: 'contesto', key: 'versione' } as const, null as string | null, {
  shape: 'versione-1',
})
const VIOLA = '#a78bfa'
const AZZURRO = '#60a5fa'
const VERDE = '#34d399'
const GIALLO = '#fbbf24'
const ROSA = '#f472b6'
const ARANCIO = '#fb923c'
const TURCHESE = '#22d3ee'
const GRIGIO = '#8b8da3'
const SPENTO = '#44465a'
const BORDO = '#4a4d66'

const COLORI: Record<string, string> = {
  messages: VIOLA,
  system_tools: AZZURRO,
  skills: VERDE,
  memory_files: GIALLO,
  system_prompt: ROSA,
  mcp_tools: ARANCIO,
  mcp_instructions: ARANCIO,
  custom_agents: TURCHESE,
}

const ORDINE = { usato: 0, libero: 1, riserva: 2 } as const

const pesanti = <T extends { token: number }>(voci: T[]): T[] => [...voci].sort((a, b) => b.token - a.token)

function fotografa(b: SessionContextBreakdown): Fotografia {
  const categorie: Riga[] = []
  for (const c of b.categories) {
    // Gli schemi "deferred" non sono nella finestra: si contano per server, sotto.
    if (c.kind === 'deferred') continue
    categorie.push({
      id: c.id ?? null,
      nome: c.name,
      token: c.tokens,
      tipo: c.kind === 'free' ? 'libero' : c.kind === 'buffer' ? 'riserva' : 'usato',
      colore: (c.id && COLORI[c.id]) || GRIGIO,
    })
  }
  categorie.sort((a, b) => ORDINE[a.tipo] - ORDINE[b.tipo] || b.token - a.token)

  const server = new Map<string, ServerMcp>()
  for (const t of b.mcpTools) {
    const s = server.get(t.serverName) ?? { nome: t.serverName, token: 0, attivi: 0, inAttesa: 0 }
    if (t.isLoaded) {
      s.token += t.tokens
      s.attivi += 1
    } else {
      s.inAttesa += 1
    }
    server.set(t.serverName, s)
  }

  const m = b.messageBreakdown
  const conversazione: Voce[] = m
    ? (
        [
          { chiave: 'risultati', token: m.toolResultTokens },
          { chiave: 'chiamate', token: m.toolCallTokens },
          { chiave: 'risposte', token: m.assistantMessageTokens },
          { chiave: 'messaggi', token: m.userMessageTokens },
          { chiave: 'allegati', token: m.attachmentTokens },
          { chiave: 'sistema', token: m.redirectedContextTokens },
          { chiave: 'nonAttribuito', token: m.unattributedTokens },
        ] satisfies Voce[]
      ).filter(v => v.token > 0)
    : []

  const s = b.skills

  return {
    elenco: s ? { incluse: s.includedSkills, totali: s.totalSkills, token: s.tokens } : null,
    totale: b.totalTokens,
    finestra: b.rawMaxTokens,
    percento: b.percentage,
    categorie,
    server: [...server.values()].sort((a, b) => b.token - a.token || b.inAttesa - a.inAttesa),
    conversazione: pesanti(conversazione),
    memoria: pesanti(
      b.memoryFiles.map(f => ({
        origine: f.type,
        percorso: f.path.split(/[\\/]/).slice(-2).join('/'),
        token: f.tokens,
      })),
    ),
  }
}

async function aggiornaAgenti($: EngineInterface): Promise<void> {
  let lista: Agente[] = []
  try {
    const tutti = await $.agent.list()
    const attivi = tutti.filter(a => a.status === 'running' || a.status === 'waiting' || a.status === 'pending')
    if (attivi.length > 0) {
      const ora = await $.clock.now()
      lista = attivi
        .sort((a, b) => a.startTime - b.startTime)
        .map(a => ({
          id: a.id,
          descrizione: a.description.replace(/\s+/g, ' ').trim(),
          tipo: a.type,
          modello: a.model?.replace(/^claude-/, '') ?? null,
          inAttesa: a.status !== 'running',
          secondi: Math.max(0, Math.floor((ora - a.startTime) / 1000)),
          token: a.tokenCount,
        }))
    }
  } catch {
    // Senza elenco la scheda resta vuota: meglio che mostrare agenti già finiti.
  }
  // Si scrive solo se cambia qualcosa, per non ridisegnare a vuoto.
  if (JSON.stringify(lista) !== JSON.stringify(await read($, agenti))) await update($, agenti, () => lista)
}

async function aggiorna($: EngineInterface): Promise<void> {
  await aggiornaAgenti($)
  try {
    const { context } = await $.session.usage({ breakdown: 'summary' })
    if (!context.breakdown) throw new Error(SENZA_DETTAGLIO)
    const foto = fotografa(context.breakdown)
    await update($, stato, () => ({ foto, errore: null }))
  } catch (e) {
    const errore = e instanceof Error ? e.message : String(e)
    // I numeri di prima restano a schermo, con l'avviso sopra.
    await update($, stato, prima => ({ ...prima, errore }))
  }
}

async function leggiVersione($: EngineInterface): Promise<void> {
  try {
    const manifesto = JSON.parse(await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`)) as { version: string }
    await update($, versione, () => manifesto.version)
  } catch {
    // Senza manifesto si mostra il pannello senza numero di versione.
  }
}

const migliaia = (n: number): string => {
  if (n < 1000) return String(Math.round(n))
  const [valore, unita] = n < 999_950 ? [n / 1000, 'k'] : [n / 1_000_000, 'M']
  return valore.toFixed(1) + unita
}

const quota = (n: number, di: number): string => {
  const p = di > 0 ? (n / di) * 100 : 0
  return p > 0 && p < 1 ? '<1%' : `${Math.round(p)}%`
}

const durata = (s: number): string => {
  if (s < 60) return `${s}s`
  const [grande, piccolo, unita] = s < 3600 ? [Math.floor(s / 60), s % 60, ['m', 's']] : [Math.floor(s / 3600), Math.floor((s % 3600) / 60), ['h', 'm']]
  return `${grande}${unita[0]} ${String(piccolo).padStart(2, '0')}${unita[1]}`
}

const stringi = (testo: string, largo: number): string =>
  testo.length <= largo ? testo.padEnd(largo) : testo.slice(0, largo - 1) + '…'

// Per i percorsi conta la fine: si taglia in mezzo, lasciando l'origine.
const stringiPercorso = (testo: string, largo: number): string => {
  if (testo.length <= largo) return testo.padEnd(largo)
  const testa = Math.floor((largo - 1) / 2)
  return testo.slice(0, testa) + '…' + testo.slice(testo.length - (largo - 1 - testa))
}

// "claude_ai_Basic_Memory_Cloud" e "plugin:claude-platform:docs" diventano leggibili.
const nomeServer = (nome: string): string => nome.replace(/^(claude[._]ai[ _]|plugin[:_])/, '').replace(/[_:]+/g, ' ')

// Un pezzo di riga con il suo stile; una riga di scheda è una lista di pezzi.
type Pezzo = { testo: string; colore?: string; tenue?: boolean; forte?: boolean }

const pz = (testo: string, stile: Omit<Pezzo, 'testo'> = {}): Pezzo => ({ testo, ...stile })

const lunghezza = (pezzi: Pezzo[]): number => pezzi.reduce((n, p) => n + p.testo.length, 0)

const celle = (n: number, di: number, largo: number): number =>
  n > 0 && di > 0 ? Math.min(largo, Math.max(1, Math.round((n / di) * largo))) : 0

const barra = (n: number, di: number, largo: number, colore: string, pieno = '━', vuoto = '─'): Pezzo[] => {
  const piene = celle(n, di, largo)
  return [pz(pieno.repeat(piene), { colore }), pz(vuoto.repeat(largo - piene), { colore: SPENTO })]
}

// La barra di tutta la finestra: un tratto per categoria, poi libero e riserva.
const barraTotale = (foto: Fotografia, largo: number): Pezzo[] => {
  let resto = largo
  const prendi = (n: number): number => {
    const k = Math.min(resto, celle(n, foto.finestra, largo))
    resto -= k
    return k
  }
  const usate = foto.categorie
    .filter(c => c.tipo === 'usato')
    .map(c => pz('━'.repeat(prendi(c.token)), { colore: c.colore }))
  const riserva = prendi(somma(foto, 'riserva'))
  return [...usate, pz('─'.repeat(resto), { colore: SPENTO }), pz('╌'.repeat(riserva), { colore: GRIGIO })]
}

const somma = (foto: Fotografia, tipo: Riga['tipo']): number =>
  foto.categorie.filter(c => c.tipo === tipo).reduce((n, c) => n + c.token, 0)

export const register: Register = (on, options) => {
  const t: Testi = testi(options.language)
  let battito: { cancel: () => void } | undefined

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'ctx-detail', description: t.descrizioneComando })
    await leggiVersione($)
    await aggiorna($)
    battito?.cancel()
    battito = $.clock.every(PASSO_AGENTI, () => aggiornaAgenti($))
    // Su un terminale stretto il pannello aperto da solo resta in attesa: va bene.
    void $.ui.open({ id: PANNELLO, title: t.titolo, columns: LARGHEZZA, backgroundColor: SFONDO })

    return next(e)
  })

  on('command.run', { command: 'ctx-detail' }, async $ => {
    await aggiorna($)
    const aperto = await $.ui.open({ id: PANNELLO, title: t.titolo, columns: LARGHEZZA, focus: true, backgroundColor: SFONDO })

    return { text: aperto.isPlaced ? t.aperto : t.nonVisibile(String(aperto.reason)) }
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) await aggiorna($)

    return next(e)
  })

  on('skill.prompt', async ($, e, next) => {
    const esito = await next(e)
    // Stima grezza: un token ogni quattro caratteri.
    const token = Math.ceil(esito.text.length / 4)
    await update($, usate, prima => {
      const gia = prima.find(s => s.nome === e.skill)
      const nuova = { nome: e.skill, volte: (gia?.volte ?? 0) + 1, token: (gia?.token ?? 0) + token }

      return [...prima.filter(s => s.nome !== e.skill), nuova]
    })

    return esito
  })

  on('ui.render', { component: 'Pane', requestId: PANNELLO }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const { foto, errore: grezzo } = await read($, stato)
    const errore = grezzo === SENZA_DETTAGLIO ? t.senzaDettaglio : grezzo
    const largo = Math.max(40, e.props.bodyColumns)
    // Dentro la scheda: tolti i due bordi e uno spazio per lato.
    const dentro = largo - 4

    const disegna = (p: Pezzo) => (
      <Text color={p.colore} dimColor={p.tenue} bold={p.forte}>
        {p.testo}
      </Text>
    )
    const sezioniChiuse = await read($, chiuse)
    const inverti = (id: Sezione) =>
      update($, chiuse, prima => (prima.includes(id) ? prima.filter(x => x !== id) : [...prima, id]))
    // Il titolo è un pulsante: apre e chiude. Da chiusa, la sezione è una riga sola con il suo totale.
    const scheda = (id: Sezione, colore: string, righe: Pezzo[][], riassunto: string) => {
      const aperta = !sezioniChiuse.includes(id)
      const titolo = `${aperta ? '▾' : '▸'} ${t.schede[id]}`
      const bottone = (
        <Button key={`sezione-${id}`} plain onPress={() => inverti(id)}>
          <Text color={colore} bold>
            {titolo}
          </Text>
        </Button>
      )
      if (!aperta) {
        return (
          <Box flexDirection="row">
            <Text color={BORDO}>── </Text>
            {bottone}
            <Text color={BORDO}> {'─'.repeat(Math.max(0, largo - titolo.length - riassunto.length - 8))} </Text>
            <Text dimColor>{riassunto}</Text>
            <Text color={BORDO}> ──</Text>
          </Box>
        )
      }

      return (
        <Box flexDirection="column">
          <Box flexDirection="row">
            <Text color={BORDO}>╭─ </Text>
            {bottone}
            <Text color={BORDO}> {'─'.repeat(Math.max(0, largo - titolo.length - 5))}╮</Text>
          </Box>
          {righe.map(pezzi => (
            <Text wrap="truncate-end">
              <Text color={BORDO}>│ </Text>
              {pezzi.filter(p => p.testo !== '').map(disegna)}
              {' '.repeat(Math.max(0, dentro - lunghezza(pezzi)))}
              <Text color={BORDO}> │</Text>
            </Text>
          ))}
          <Text color={BORDO} wrap="truncate-end">
            ╰{'─'.repeat(largo - 2)}╯
          </Text>
        </Box>
      )
    }
    const nota = (testo: string): Pezzo[] => [pz(stringi(testo, dentro), { tenue: true })]

    const pulsante = <Button key="aggiorna" plain hotkey="r" label={t.aggiorna} onPress={() => aggiorna($)} />

    if (!foto) {
      return (
        <Box flexDirection="column">
          <Text dimColor>{errore ? t.datiNonDisponibili(errore) : t.nessunDato}</Text>
          {pulsante}
        </Box>
      )
    }

    const percento = `${foto.percento}%`
    const suTotale = `${migliaia(foto.totale)} / ${migliaia(foto.finestra)}`
    const testata: Pezzo[][] = [
      [
        pz(percento, { colore: VIOLA, forte: true }),
        pz(`  ${t.occupato}`),
        pz(suTotale.padStart(dentro - percento.length - t.occupato.length - 2), { tenue: true }),
      ],
      barraTotale(foto, dentro),
      nota(t.liberoRiserva(migliaia(somma(foto, 'libero')), migliaia(somma(foto, 'riserva')))),
    ]

    // Due righe per agente: cosa fa, da quanto e con quanti token; sotto, tipo e modello.
    const inCorso = await read($, agenti)
    const alLavoro: Pezzo[][] = inCorso.flatMap(a => [
      [
        pz('● ', { colore: a.inAttesa ? GIALLO : VERDE }),
        pz(stringi(a.descrizione, dentro - 17) + ' '),
        pz(durata(a.secondi).padStart(7), { tenue: true }),
        pz(migliaia(a.token).padStart(7), { forte: true }),
      ],
      nota(`  ${[a.tipo, a.modello, a.inAttesa ? t.agenteInAttesa : null].filter(Boolean).join(' · ')}`),
    ])

    // Pallino, nome, barra, 7 per i token e 5 per la percentuale.
    const occupate = foto.categorie.filter(c => c.tipo === 'usato')
    const nomeLargo = Math.min(21, dentro - 19)
    const barraLarga = dentro - nomeLargo - 15
    const massimo = Math.max(0, ...occupate.map(c => c.token))
    const categorie = occupate.map(c => [
      pz('● ', { colore: c.colore }),
      pz(stringi((c.id && t.categorie[c.id]) || c.nome, nomeLargo) + ' '),
      ...barra(c.token, massimo, barraLarga, c.colore),
      pz(migliaia(c.token).padStart(7), { forte: true }),
      pz(quota(c.token, foto.finestra).padStart(5), { tenue: true }),
    ])

    // Pallino, nome, poi tre colonne di numeri allineate a destra, larghe quanto le intestazioni.
    const [colToken, colAttivi, colAttesa] = t.colonneServer
    const l1 = Math.max(5, colToken.length)
    const l2 = Math.max(6, colAttivi.length) + 1
    const l3 = Math.max(6, colAttesa.length) + 1
    const serverLargo = dentro - 2 - l1 - l2 - l3
    const server: Pezzo[][] = foto.server.map(s => {
      const spento = s.attivi === 0
      return [
        pz(spento ? '○ ' : '● ', { colore: spento ? SPENTO : VERDE }),
        pz(stringi(nomeServer(s.nome), serverLargo), { tenue: spento }),
        pz((spento ? '–' : migliaia(s.token)).padStart(l1), { tenue: spento }),
        pz(String(s.attivi).padStart(l2), { colore: spento ? GRIGIO : VERDE }),
        pz(String(s.inAttesa).padStart(l3), { tenue: true }),
      ]
    })
    const intestazione = colToken.padStart(l1) + colAttivi.padStart(l2) + colAttesa.padStart(l3)
    if (server.length > 0) server.unshift([pz(intestazione.padStart(dentro), { tenue: true })])
    else server.push(nota(t.nessunMcp))
    if (foto.server.some(s => s.inAttesa > 0)) server.push(nota(t.inAttesa))

    const caricate = await read($, usate)
    const skill: Pezzo[][] = pesanti(caricate).map(s => [
      pz('● ', { colore: VERDE }),
      pz(stringiPercorso(s.nome, dentro - 14)),
      pz(`×${s.volte}`.padStart(5), { tenue: true }),
      pz(migliaia(s.token).padStart(7), { forte: true }),
    ])
    if (skill.length === 0) skill.push(nota(t.nessunaSkill))
    if (foto.elenco) {
      const { incluse, totali, token } = foto.elenco
      skill.push(nota(t.inElenco(incluse, totali, migliaia(token))))
    }

    const primo = Math.max(0, ...foto.conversazione.map(v => v.token))
    const conversazione = foto.conversazione.map(v => [
      pz(stringi(t.conversazione[v.chiave], dentro - 16) + ' '),
      ...barra(v.token, primo, 8, VIOLA, '▰', '▱'),
      pz(migliaia(v.token).padStart(7)),
    ])

    const memoria = foto.memoria.map(v => [
      pz(stringiPercorso(`${t.origini[v.origine] ?? v.origine} · ${v.percorso}`, dentro - 7)),
      pz(migliaia(v.token).padStart(7), { colore: GIALLO }),
    ])

    const numero = await read($, versione)
    const totale = (voci: { token: number }[]) => migliaia(voci.reduce((n, v) => n + v.token, 0))

    return (
      <Box flexDirection="column">
        {errore && <Text color="warning">{t.aggiornamentoFallito(errore)}</Text>}
        {scheda('contesto', VIOLA, testata, percento)}
        {scheda('categoria', AZZURRO, categorie, totale(occupate))}
        {scheda('agenti', TURCHESE, alLavoro.length ? alLavoro : [nota(t.nessunAgente)], String(inCorso.length))}
        {scheda('server', VERDE, server, totale(foto.server))}
        {scheda('skill', VERDE, skill, String(caricate.length))}
        {scheda(
          'conversazione',
          VIOLA,
          conversazione.length ? conversazione : [nota(t.conversazioneVuota)],
          totale(foto.conversazione),
        )}
        {scheda('memoria', GIALLO, memoria.length ? memoria : [nota(t.nessunaMemoria)], totale(foto.memoria))}
        {pulsante}
        <Text dimColor>{t.comeAprire}</Text>
        <Text dimColor>{t.stime}</Text>
        {numero && <Text dimColor>contesto v{numero}</Text>}
      </Box>
    )
  })
}

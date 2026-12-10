import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'contesto',
  component: 'Pane',
  requestId: 'contesto',
  props: {
    title: 'Context',
    isFocused: true,
    bodyColumns: 46,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const riga = (id: string, tokens: number, kind: string) => ({
  id,
  name: id,
  tokens,
  kind,
  color: 'inactive',
  isDeferred: kind === 'deferred',
})

const misura = (messaggi: number) => ({
  startedAt: 0,
  rateLimits: [],
  context: {
    window: 200_000,
    breakdown: {
      categories: [
        riga('system_prompt', 3_000, 'used'),
        riga('messages', messaggi, 'used'),
        riga('mcp_tools_deferred', 9_000, 'deferred'),
        riga('free_space', 100_000, 'free'),
        riga('autocompact_buffer', 33_000, 'buffer'),
      ],
      totalTokens: messaggi + 3_000,
      rawMaxTokens: 200_000,
      percentage: Math.round((messaggi + 3_000) / 2_000),
      mcpTools: [
        { name: 'mcp__linear__a', serverName: 'linear', tokens: 700, isLoaded: true },
        { name: 'mcp__linear__b', serverName: 'linear', tokens: 5_000, isLoaded: false },
      ],
      skills: {
        totalSkills: 12,
        includedSkills: 10,
        tokens: 2_400,
        skillFrontmatter: [],
      },
      memoryFiles: [{ path: 'C:\\progetti\\esempio\\CLAUDE.md', type: 'Project', tokens: 250 }],
      messageBreakdown: {
        toolCallTokens: 2_000,
        toolResultTokens: 30_000,
        attachmentTokens: 500,
        assistantMessageTokens: 8_000,
        userMessageTokens: 1_000,
        redirectedContextTokens: 0,
        unattributedTokens: 0,
      },
    },
  },
})

// Le frasi attese in ciascuna lingua; l'inglese è la lingua predefinita.
const LINGUE = [
  {
    lingua: 'en',
    options: {},
    testata: /22% +used +44\.5k \/ 200\.0k/,
    categoria: /● Messages +━+─* +41\.5k +21%/,
    libero: /free 100\.0k · buffer 33\.0k/,
    colonne: /token +loaded +deferred/,
    conversazione: /Tool results +▰+▱* +30\.0k/,
    memoria: /Project · .*CLAUDE\.md +250/,
    prima: 'Messages ',
    dopo: 'System prompt',
    dopoRisposta: /used +63\.0k/,
    dopoPulsante: /used +83\.0k/,
    aperto: 'Context panel opened.',
    senzaDati: /Data not available: breakdown not available/,
    nessunaSkill: /No skills used yet/,
    elenco: /Listed: 10 of 12 · 2\.4k tokens/,
  },
  {
    lingua: 'it',
    options: { language: 'it' },
    testata: /22% +occupato +44\.5k \/ 200\.0k/,
    categoria: /● Conversazione +━+─* +41\.5k +21%/,
    libero: /libero 100\.0k · riserva 33\.0k/,
    colonne: /token +attivi +attesa/,
    conversazione: /Risultati degli strumenti +▰+▱* +30\.0k/,
    memoria: /Progetto · .*CLAUDE\.md +250/,
    prima: 'Conversazione ',
    dopo: 'Istruzioni di sistema',
    dopoRisposta: /occupato +63\.0k/,
    dopoPulsante: /occupato +83\.0k/,
    aperto: 'Pannello del contesto aperto.',
    senzaDati: /Dati non disponibili: dettaglio non disponibile/,
    nessunaSkill: /Nessuna skill usata finora/,
    elenco: /In elenco: 10 di 12 · 2\.4k token/,
  },
] as const

for (const L of LINGUE) {
  test(`[${L.lingua}] il pannello mostra il contesto e si aggiorna`, { options: L.options }, async ($, on) => {
    let messaggi = 41_500
    const richieste: unknown[] = []
    const aperture: unknown[] = []
    let righeDiStato = 0
    on('session.usage', (_, e) => {
      richieste.push(e.breakdown)

      return { value: misura(messaggi) } as never
    })
    on('command.register', () => ({ value: { command: 'ctx-detail' } }))
    on('ui.open', (_, e) => {
      aperture.push(e.columns)

      return { value: { isPlaced: true } }
    })
    on('ui.status', () => {
      righeDiStato += 1

      return { value: undefined }
    })
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('session.measure', (_, e) => ({ changed: e.changed }))

    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    expect(aperture).toEqual([48])

    for (const surface of ['terminal', 'desktop'] as const) {
      messaggi = 41_500
      await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
      const ui = await $.ui.mount({ ...PANE, surface })
      const ha = async (testo: RegExp) => expect(await ui.find({ type: 'Text', text: testo })).toBeDefined()

      await ha(L.testata)
      await ha(L.categoria)
      await ha(L.libero)
      await ha(L.colonne)
      await ha(/● linear +700 +1 +1/)
      await ha(L.conversazione)
      await ha(L.memoria)
      expect(await ui.find({ type: 'Text', text: /mcp_tools_deferred/ })).toBeUndefined()

      // La categoria più pesante viene prima.
      const tutto = (await ui.findAll({ type: 'Text' })).map(t => t.text).join('\n')
      expect(tutto.indexOf(L.prima) < tutto.indexOf(L.dopo)).toBe(true)

      // Le schede restano allineate: ogni riga è larga quanto il pannello.
      const bordate = (await ui.findAll({ type: 'Text', text: /^[╭│╰].*[╮│╯]$/ })).map(x => x.text)
      expect(bordate.length > 10).toBe(true)
      expect(bordate.filter(x => x.length !== 46)).toEqual([])

      // Dopo una risposta i numeri cambiano da soli.
      messaggi = 60_000
      await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
      await ha(L.dopoRisposta)

      // E anche con il pulsante.
      messaggi = 80_000
      await ui.press({ key: 'aggiorna' })
      await ha(L.dopoPulsante)
      await ui.unmount()
    }

    expect(richieste.every(r => r === 'summary')).toBe(true)
    expect(righeDiStato).toBe(0)
  })

  test(`[${L.lingua}] /ctx-detail apre il pannello`, { options: L.options }, async ($, on) => {
    const aperture: unknown[] = []
    on('session.usage', () => ({ value: misura(1_000) }) as never)
    on('ui.open', (_, e) => {
      aperture.push(e.columns)

      return { value: { isPlaced: true } }
    })

    const esito = await $.command.run({
      command: 'ctx-detail',
      args: '',
      origin: { kind: 'composer' },
      presentation: { isFullscreen: true, columns: 160 },
    } as never)

    expect(aperture).toEqual([48])
    expect(esito.text).toBe(L.aperto)
  })

  test(`[${L.lingua}] se i dati mancano lo dice`, { options: L.options }, async ($, on) => {
    on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { window: 200_000 } } }))
    on('session.measure', (_, e) => ({ changed: e.changed }))

    await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })

    expect(await ui.find({ type: 'Text', text: L.senzaDati })).toBeDefined()
    await ui.unmount()
  })

  test(`[${L.lingua}] la scheda Skill mostra quelle usate nella sessione`, { options: L.options }, async ($, on) => {
    on('session.usage', () => ({ value: misura(1_000) }) as never)
    on('session.measure', (_, e) => ({ changed: e.changed }))
    on('skill.prompt', (_, e) => ({ text: e.text }))

    await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
    const ha = async (testo: RegExp) => expect(await ui.find({ type: 'Text', text: testo })).toBeDefined()

    await ha(L.nessunaSkill)
    await ha(L.elenco)

    await $.skill.prompt({ skill: 'tdd', text: 'x'.repeat(4_000) })
    const esito = await $.skill.prompt({ skill: 'mattpocock-skills:code-review', text: 'y'.repeat(8_000) })
    await $.skill.prompt({ skill: 'tdd', text: 'x'.repeat(4_000) })

    // Il testo della skill passa com'era.
    expect(esito.text.length).toBe(8_000)
    await ha(/● tdd +×2 +2\.0k/)
    await ha(/● mattpocock.*….*:code-review +×1 +2\.0k/)

    const bordate = (await ui.findAll({ type: 'Text', text: /^[╭│╰].*[╮│╯]$/ })).map(x => x.text)
    expect(bordate.filter(x => x.length !== 46)).toEqual([])
    await ui.unmount()
  })
}

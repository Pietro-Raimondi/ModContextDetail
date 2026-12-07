import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'contesto',
  component: 'Pane',
  requestId: 'contesto',
  props: {
    title: 'Contesto',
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

test('il pannello mostra il contesto e si aggiorna', async ($, on) => {
  let messaggi = 41_500
  const richieste: unknown[] = []
  const aperture: unknown[] = []
  let righeDiStato = 0
  on('session.usage', (_, e) => {
    richieste.push(e.breakdown)

    return { value: misura(messaggi) } as never
  })
  on('command.register', () => ({ value: { command: 'contesto' } }))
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

    await ha(/22% +occupato +44,5k \/ 200,0k/)
    await ha(/● Conversazione +━+─* +41,5k +21%/)
    await ha(/libero 100,0k · riserva 33,0k/)
    await ha(/token +attivi +attesa/)
    await ha(/● linear +700 +1 +1/)
    await ha(/Risultati degli strumenti +▰+▱* +30,0k/)
    await ha(/Progetto · .*CLAUDE\.md +250/)
    expect(await ui.find({ type: 'Text', text: /mcp_tools_deferred/ })).toBeUndefined()

    // La categoria più pesante viene prima.
    const tutto = (await ui.findAll({ type: 'Text' })).map(t => t.text).join('\n')
    expect(tutto.indexOf('Conversazione ') < tutto.indexOf('Istruzioni di sistema')).toBe(true)

    // Le schede restano allineate: ogni riga è larga quanto il pannello.
    const bordate = (await ui.findAll({ type: 'Text', text: /^[╭│╰].*[╮│╯]$/ })).map(x => x.text)
    expect(bordate.length > 10).toBe(true)
    expect(bordate.filter(x => x.length !== 46)).toEqual([])

    // Dopo una risposta i numeri cambiano da soli.
    messaggi = 60_000
    await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
    await ha(/occupato +63,0k/)

    // E anche con il pulsante.
    messaggi = 80_000
    await ui.press({ key: 'aggiorna' })
    await ha(/occupato +83,0k/)
    await ui.unmount()
  }

  expect(richieste.every(r => r === 'summary')).toBe(true)
  expect(righeDiStato).toBe(0)
})

test('/contesto apre il pannello', async ($, on) => {
  const aperture: unknown[] = []
  on('session.usage', () => ({ value: misura(1_000) }) as never)
  on('ui.open', (_, e) => {
    aperture.push(e.columns)

    return { value: { isPlaced: true } }
  })

  const esito = await $.command.run({
    command: 'contesto',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: true, columns: 160 },
  } as never)

  expect(aperture).toEqual([48])
  expect(esito.text).toBe('Pannello del contesto aperto.')
})

test('se i dati mancano lo dice', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { window: 200_000 } } }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })

  expect(await ui.find({ type: 'Text', text: /Dati non disponibili/ })).toBeDefined()
  await ui.unmount()
})

test('la scheda Skill mostra quelle usate nella sessione', async ($, on) => {
  on('session.usage', () => ({ value: misura(1_000) }) as never)
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('skill.prompt', (_, e) => ({ text: e.text }))

  await $.session.measure({ context: { window: 200_000 }, rateLimits: [], changed: ['context'] })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const ha = async (testo: RegExp) => expect(await ui.find({ type: 'Text', text: testo })).toBeDefined()

  await ha(/Nessuna skill usata finora/)
  await ha(/In elenco: 10 di 12 · 2,4k token/)

  await $.skill.prompt({ skill: 'tdd', text: 'x'.repeat(4_000) })
  const esito = await $.skill.prompt({ skill: 'mattpocock-skills:code-review', text: 'y'.repeat(8_000) })
  await $.skill.prompt({ skill: 'tdd', text: 'x'.repeat(4_000) })

  // Il testo della skill passa com'era.
  expect(esito.text.length).toBe(8_000)
  await ha(/● tdd +×2 +2,0k/)
  await ha(/● mattpocock.*….*:code-review +×1 +2,0k/)

  const bordate = (await ui.findAll({ type: 'Text', text: /^[╭│╰].*[╮│╯]$/ })).map(x => x.text)
  expect(bordate.filter(x => x.length !== 46)).toEqual([])
  await ui.unmount()
})

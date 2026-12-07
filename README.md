# contesto

Una mod per [Claude Code](https://claude.com/claude-code) che aggiunge un pannello laterale con quello che occupa la finestra di contesto della sessione: quanto spazio è usato, quanto ne resta e chi lo sta consumando.

<img src="docs/screenshot.png" alt="Il pannello Contesto: percentuale occupata, categorie, server MCP, skill, conversazione e file di memoria" width="360">

> Progetto personale, non ufficiale e non collegato ad Anthropic.

## Cosa mostra

- **Contesto**: percentuale occupata, token usati sul totale e una barra colorata per categoria, con spazio libero e riserva per la compattazione.
- **Per categoria**: istruzioni di sistema, strumenti, strumenti MCP, skill, memoria, conversazione.
- **Server MCP**: per ogni server, i token occupati e quanti strumenti sono attivi o in attesa (quelli in attesa non occupano spazio).
- **Skill**: le skill caricate nella sessione, quante volte e quanti token circa.
- **Conversazione**: quanto pesano risultati e chiamate degli strumenti, risposte di Claude, i tuoi messaggi e gli allegati.
- **File di memoria**: i `CLAUDE.md` e gli altri file di memoria caricati.

I numeri si aggiornano da soli dopo ogni risposta. Sono stime calcolate in locale: la mod non consuma token e non manda dati da nessuna parte.

## Requisiti

- Claude Code **2.1.337 o successivo**. Controlla con `claude --version` e, se serve, aggiorna con `claude update`.
- Testi dell'interfaccia in italiano.

## Installazione

La mod va nella cartella `~/.claude/skills/contesto`:

- Windows: `C:\Users\<tuo-nome>\.claude\skills\contesto`
- macOS / Linux: `/Users/<tuo-nome>/.claude/skills/contesto` oppure `/home/<tuo-nome>/.claude/skills/contesto`

Se la cartella `contesto` esiste già (per esempio da un'installazione precedente), cancellala prima di installare.

### Con git (consigliato)

**Windows (PowerShell):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git "$HOME\.claude\skills\contesto"
```

**macOS / Linux (o Git Bash su Windows):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git ~/.claude/skills/contesto
```

> Su Windows non usare `~` in PowerShell o nel Prompt dei comandi: git non lo capisce e creerebbe una cartella chiamata `~` dove ti trovi.

### Senza git

1. Su GitHub premi **Code → Download ZIP**.
2. Estrai lo ZIP: otterrai una cartella `ModContextDetail-main`.
3. Rinominala in `contesto` e spostala in `~/.claude/skills/` (se la cartella `skills` non c'è, creala).

### Controllo

Alla fine la cartella deve contenere:

```
~/.claude/skills/contesto/
├── .claude-plugin/plugin.json
├── hooks/hooks.json
├── hooks/register.tsx
├── types/index.d.ts
├── contesto.test.tsx
├── docs/screenshot.png
├── README.md
└── LICENSE
```

Se vuoi, verifica che sia tutto a posto.

**Windows (PowerShell):**

```
claude plugin validate "$HOME\.claude\skills\contesto"
claude plugin test "$HOME\.claude\skills\contesto"
```

**macOS / Linux (o Git Bash su Windows):**

```
claude plugin validate ~/.claude/skills/contesto
claude plugin test ~/.claude/skills/contesto
```

Poi **chiudi e riapri Claude Code**.

## Uso

- Il pannello si apre da solo all'inizio di ogni sessione, se nel terminale c'è abbastanza spazio.
- Scrivi **`/contesto`** per aprirlo (o riportarlo in primo piano) quando vuoi.
- Premi **`a`** o il pulsante **Aggiorna** per ricalcolare subito i numeri.

## Aggiornare

Se l'hai installata con git:

```
cd ~/.claude/skills/contesto
git pull
```

Poi riavvia Claude Code. Se l'hai installata dallo ZIP, cancella la cartella e ripeti l'installazione.

## Disinstallare

Cancella la cartella `~/.claude/skills/contesto` e riavvia Claude Code.

## Limiti

- Il sistema delle mod di Claude Code è recente: un aggiornamento futuro potrebbe richiedere modifiche alla mod.
- Se usi Claude Code con un account di lavoro, la tua organizzazione potrebbe non permettere i plugin.
- Su un terminale molto stretto il pannello non trova posto: allarga la finestra o usa `/contesto`.

## Licenza

[MIT](LICENSE): gratuita, puoi usarla, modificarla e ridistribuirla liberamente.

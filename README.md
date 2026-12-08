# contesto

Una mod per [Claude Code](https://claude.com/claude-code) che aggiunge un pannello laterale con quello che occupa la finestra di contesto della sessione: quanto spazio è usato, quanto ne resta e chi lo sta consumando.

> [!IMPORTANT]
> **Serve Claude Code 2.1.337 o successivo.** Controlla la tua versione da terminale:
>
> ```
> claude --version
> ```
>
> Se è più vecchia, aggiorna con `claude update` e riapri Claude Code. Con una versione vecchia la mod non funziona (il pannello non compare o compare incompleto), ma Claude Code continua a funzionare normalmente.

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

I testi del pannello sono in italiano.

## Installazione

Scegli **un solo** metodo: installarla due volte la farebbe caricare due volte.

### Dentro Claude Code (consigliato)

In una sessione di Claude Code nel terminale, scrivi:

```
/plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail
```

1. Alla domanda `Add marketplace?` rispondi `y`.
2. Scegli dove installarla: premi **Invio** per la prima opzione (per il tuo utente, così vale in tutti i progetti).
3. Comparirà `Installed contesto. Plugin is now active.`: la mod è già attiva.

Lo stesso, da terminale fuori da Claude Code:

```
claude plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail
```

Nell'app desktop, dove `/plugin` non c'è: premi **+** accanto alla casella del messaggio → **Plugins** → **Add marketplace** con `Pietro-Raimondi/ModContextDetail` → **Add plugin**.

### A mano, con git

La mod va nella cartella `~/.claude/skills/contesto`. Se esiste già (per esempio da un'installazione precedente), cancellala prima.

**Windows (PowerShell):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git "$HOME\.claude\skills\contesto"
```

**macOS / Linux (o Git Bash su Windows):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git ~/.claude/skills/contesto
```

> Su Windows non usare `~` in PowerShell o nel Prompt dei comandi: git non lo capisce e creerebbe una cartella chiamata `~` dove ti trovi.

Poi **chiudi e riapri Claude Code**.

### A mano, senza git

1. Su GitHub premi **Code → Download ZIP**.
2. Estrai lo ZIP: otterrai una cartella `ModContextDetail-main`.
3. Rinominala in `contesto` e spostala in `~/.claude/skills/` (se la cartella `skills` non c'è, creala).
4. Chiudi e riapri Claude Code.

Per controllare un'installazione a mano:

```
claude plugin validate "$HOME\.claude\skills\contesto"   # Windows (PowerShell)
claude plugin validate ~/.claude/skills/contesto          # macOS / Linux
```

## Uso

- Il pannello si apre da solo all'inizio di ogni sessione, se nel terminale c'è abbastanza spazio.
- Scrivi **`/contesto`** per aprirlo (o riportarlo in primo piano) quando vuoi.
- Premi **`a`** o il pulsante **Aggiorna** per ricalcolare subito i numeri.

## Aggiornare

- **Installata dentro Claude Code:** da terminale `claude plugin update contesto`, poi in Claude Code `/reload-plugins` (o riavvialo).
- **Installata con git:** `git pull` nella cartella `~/.claude/skills/contesto`, poi riavvia Claude Code.
- **Installata dallo ZIP:** cancella la cartella e ripeti l'installazione.

## Disinstallare

- **Installata dentro Claude Code:** `claude plugin uninstall contesto`.
- **Installata a mano:** cancella la cartella `~/.claude/skills/contesto`.

Poi riavvia Claude Code.

## Problemi?

- **Il pannello non compare:** controlla la versione con `claude --version` (serve la 2.1.337 o successiva), poi prova `/contesto`.
- **Terminale stretto:** il pannello si apre da solo solo se c'è abbastanza spazio. Allarga la finestra o usa `/contesto`.
- **Account di lavoro:** la tua organizzazione potrebbe non permettere i plugin.
- Il sistema delle mod di Claude Code è recente: un aggiornamento futuro potrebbe richiedere modifiche alla mod.

Per segnalare un problema apri una [Issue](https://github.com/Pietro-Raimondi/ModContextDetail/issues).

## Licenza

[MIT](LICENSE): gratuita, puoi usarla, modificarla e ridistribuirla liberamente.

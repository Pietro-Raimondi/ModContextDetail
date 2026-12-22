# contesto

[English](README.md) · **Italiano**

Una mod per [Claude Code](https://claude.com/claude-code) che aggiunge un pannello laterale con quello che occupa la finestra di contesto della sessione: quanto spazio è usato, quanto ne resta e chi lo sta consumando.

> [!IMPORTANT]
> **Serve Claude Code 2.1.337 o successivo.** Controlla la tua versione da terminale:
>
> ```
> claude --version
> ```
>
> Se è più vecchia, aggiorna con `claude update` e riapri Claude Code. Con una versione vecchia la mod non funziona (il pannello non compare o compare incompleto), ma Claude Code continua a funzionare normalmente.

<img src="docs/screenshot-it.png" alt="Il pannello Contesto: percentuale occupata, categorie, agenti al lavoro, server MCP, skill, conversazione e file di memoria" width="360">

> Progetto personale, non ufficiale e non collegato ad Anthropic.

## Cosa mostra

- **Contesto**: percentuale occupata, token usati sul totale e una barra colorata per categoria, con spazio libero e riserva per la compattazione.
- **Per categoria**: istruzioni di sistema, strumenti, strumenti MCP, skill, memoria, conversazione.
- **Agenti al lavoro**: i subagenti e i compagni di squadra occupati in questo momento, con compito, tipo, modello, tempo trascorso e token usati. Si aggiorna ogni 2 secondi.
- **Server MCP**: per ogni server, i token occupati e quanti strumenti sono attivi o in attesa (quelli in attesa non occupano spazio).
- **Skill**: le skill caricate nella sessione, quante volte e quanti token circa.
- **Conversazione**: quanto pesano risultati e chiamate degli strumenti, risposte di Claude, i tuoi messaggi e gli allegati.
- **File di memoria**: i `CLAUDE.md` e gli altri file di memoria caricati.

Un clic sul titolo di una sezione la chiude o la apre (da tastiera: dai il focus al pannello, raggiungi il titolo con **tab** e premi **Invio**). Ogni sessione parte con tutte le sezioni aperte; quelle chiuse mostrano il totale nella riga del titolo.

I numeri si aggiornano da soli dopo ogni risposta. Sono stime calcolate in locale: la mod non consuma token e non manda dati da nessuna parte.

In fondo al pannello c'è il numero di versione.

Il pannello è in inglese o in italiano: la lingua si sceglie durante l'installazione (vedi [Lingua](#lingua)).

## Installazione

Scegli **un solo** metodo: installarla due volte la farebbe caricare due volte.

### Dentro Claude Code (consigliato)

In una sessione di Claude Code nel terminale, scrivi:

```
/plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail
```

1. Alla domanda `Add marketplace?` rispondi `y`.
2. Scegli dove installarla: premi **Invio** per la prima opzione (per il tuo utente, così vale in tutti i progetti).
3. Scegli la lingua del pannello: `en` (inglese) o `it` (italiano).
4. Comparirà `Installed contesto. Plugin is now active.`: la mod è già attiva.

Lo stesso, da terminale fuori da Claude Code:

```
claude plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail --config language=it
```

(senza `--config language=it` il pannello è in inglese)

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
- Scrivi **`/ctx-detail`** per aprirlo (o riportarlo in primo piano) quando vuoi.
- Premi **`r`** o il pulsante **Aggiorna** per ricalcolare subito i numeri.

> Il tasto `r` funziona solo quando il pannello ha il focus: dopo `/ctx-detail`, con **ctrl+x** e poi **tab**, o con un clic sul pannello. Quando scrivi nella casella del messaggio, `r` scrive una "r". Premi **Esc** per tornare alla casella del messaggio.

## Lingua

Il pannello è in inglese (`en`, predefinito) o in italiano (`it`). Se l'hai installata con `/plugin install`, la lingua te l'ha chiesta durante l'installazione.

Per cambiarla dopo, in una sessione di Claude Code scrivi:

```
/plugin configure contesto@pietro-raimondi
```

Scegli `en` o `it` per **Language**, poi scrivi `/reload-plugins` (o riavvia Claude Code) per applicarla.

Da terminale (macOS, Linux o Git Bash su Windows; in PowerShell non funziona), sostituendo `it` con `en` per l'inglese:

```
echo '{"language":"it"}' | claude plugin configure contesto@pietro-raimondi --values-stdin
```

Se l'hai installata a mano (git o ZIP), l'installazione non chiede niente e il pannello parte in inglese. Per cambiare lingua usa gli stessi comandi con `contesto@skills-dir` al posto di `contesto@pietro-raimondi`.

> Il nome completo da usare è quello che mostra `claude plugin list`.

## Aggiornare

- **Installata dentro Claude Code:** da terminale

  ```
  claude plugin update contesto
  ```

  poi in Claude Code `/reload-plugins` (o riavvialo).
- **Installata con git:** `git pull` nella cartella `~/.claude/skills/contesto`, poi riavvia Claude Code.
- **Installata dallo ZIP:** cancella la cartella e ripeti l'installazione.

Cosa è cambiato in ogni versione: [Changelog](CHANGELOG.it.md).

## Disinstallare

- **Installata dentro Claude Code:** `claude plugin uninstall contesto`.
- **Installata a mano:** cancella la cartella `~/.claude/skills/contesto`.

Poi riavvia Claude Code.

## Problemi?

- **Il pannello non compare:** controlla la versione con `claude --version` (serve la 2.1.337 o successiva), poi prova `/ctx-detail`.
- **Terminale stretto:** il pannello si apre da solo solo se c'è abbastanza spazio. Allarga la finestra o usa `/ctx-detail`.
- **Account di lavoro:** la tua organizzazione potrebbe non permettere i plugin.
- Il sistema delle mod di Claude Code è recente: un aggiornamento futuro potrebbe richiedere modifiche alla mod.

Per segnalare un problema apri una [Issue](https://github.com/Pietro-Raimondi/ModContextDetail/issues).

## Licenza

[MIT](LICENSE): gratuita, puoi usarla, modificarla e ridistribuirla liberamente.

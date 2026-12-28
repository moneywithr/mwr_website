# Arbeitsablauf (Git)

- Dies ist das einzige Arbeits-Repo für die Website (verbunden mit `origin` auf GitHub).
- Nach Änderungen: direkt lokal committen, ohne jedes Mal zu fragen.
- Vor `git push`: immer kurz beim Nutzer nachfragen und auf Bestätigung warten.

# Arabische Schreibweise

- Tanwin al-Fath (ً) immer auf den letzten Buchstaben VOR dem Alif setzen (nahwi-korrekte Regel, wie im Mushaf und bei den Sprachakademien): `رسميًا`, `شكرًا`, `مجانًا`, `غالبًا`, `قريبًا` – NICHT `رسمياً`, `شكراً`, `مجاناً`.
- Grund: das Tanwin ist die Endung des letzten Buchstabens; das Alif danach ist nur Schreib-/Pausenzeichen und trägt keinen Vokal.
- Gilt für alle Texte (HTML, `js/i18n.js`, sonstige JS-Dateien). Vor dem Commit prüfen: `git grep -I $'\u0627\u064B'` darf nichts finden.

# Gedankenstrich

- Nie den langen Gedankenstrich `—` (Em-Dash) verwenden, nirgends auf der Website (HTML, `js/i18n.js`, sonstige JS/CSS-Texte), egal in welcher Sprache. Wirkt wie KI-generierter Text.
- Stattdessen je nach Satz: Komma, Punkt, Doppelpunkt oder „و“ / neuer Satz.
- Vor dem Commit prüfen: `git grep -I "—" -- . ':!graphify-out' ':!CLAUDE.md'` darf nichts finden.

# Mobile zuerst

- Schwerpunkt ist immer die Nutzung auf dem Handy: Die meisten Besucher kommen mobil.
- Änderungen und Prüfungen zuerst in der Handy-Ansicht (ca. 390 px, zusätzlich 320 px) machen, Desktop danach.
- Bei Zielkonflikten zwischen Handy und Desktop gewinnt das Handy.

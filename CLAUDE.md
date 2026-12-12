# Arbeitsablauf (Git)

- Dies ist das einzige Arbeits-Repo für die Website (verbunden mit `origin` auf GitHub).
- Nach Änderungen: direkt lokal committen, ohne jedes Mal zu fragen.
- Vor `git push`: immer kurz beim Nutzer nachfragen und auf Bestätigung warten.

# Arabische Schreibweise

- Tanwin al-Fath (ً) immer auf das Alif setzen, nicht auf den Buchstaben davor: `رسمياً`, `شكراً`, `مجاناً`, `غالباً`, `قريباً` – NICHT `رسميًا`, `شكرًا`, `مجانًا`.
- Gilt für alle Texte (HTML, `js/i18n.js`, sonstige JS-Dateien). Vor dem Commit prüfen: `git grep -I $'ًا'` darf nichts finden.

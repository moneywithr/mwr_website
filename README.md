# Money with Rami, Projektstruktur

```
project/
├─ index.html                             Startseite (/): Links, Mini-Rechner, Newsletter
├─ calculator/                            Rechner (/calculator/ selbst leitet auf /#t-tools)
│  ├─ spending_plan/                      Ausgabenplan
│  ├─ investment/                         Investitionsrechner
│  ├─ financial_freedom/                  Finanzielle Freiheit
│  ├─ fund_etf_fees/                      ETF vs. Fonds Kostenvergleich
│  └─ etf_overlap/                        ETF-Overlap (auf der Startseite nicht verlinkt)
├─ brokers/                               Broker-Finder (ohne TradersPlace)
├─ newsletter/confirmed/                  Seite nach Klick auf den Newsletter-Bestätigungslink
├─ links/  stuff_i_use/                   Nur Weiterleitungen alter Adressen, nicht löschen (Brevo leitet
│                                         noch auf /links/newsletter_confirmed/)
├─ one-on-one-coaching/                   Coaching 1:1 (ausgeblendet, noindex): Termin per Cal.com buchen
├─ group-coaching/                        Leitet auf / weiter (alte Verkaufsseite entfernt)
├─ group-coaching-v2/                     Neue Verkaufsseite Gruppen-Coaching (noindex, Stripe-Link und AGB fehlen noch)
├─ coaching/                              Leitet auf / weiter; Unterseiten noch für die Warteliste
│  ├─ thank-you/                          Bestätigungsseite nach dem Absenden des Wartelisten-Formulars
│  └─ confirmed/                          Seite nach Klick auf den Double-Opt-In-Link
├─ workshop/                              Leitet auf /workshop/avd27/ weiter
│  ├─ avd27/                              Gratis-Workshop Altersvorsorgedepot (noindex)
│  ├─ thank-you/                          Seite nach dem Absenden (in Brevo als Weiterleitung eintragen)
│  └─ confirmed/                          Seite nach Klick auf den Bestätigungslink (in Brevo eintragen)
├─ impressum/  datenschutz/               Rechtstexte
├─ fonts/                                 Selbst gehostete Schriften (woff2)
├─ img/flags/                             Länderflaggen (SVG) für die Bewertungen
├─ img/broker-logos/                      Logos im Broker-Finder (auf Anzeigegröße zugeschnitten)
├─ img/social/og-cover.png                Vorschaubild beim Teilen (1200x630)
├─ tools/                                 Wartungsskripte, siehe "Wartung"
├─ css/
│  ├─ style.css                           Alle Styles der Website + @font-face-Deklarationen
│  └─ coaching.css                        Nur für die Coaching-Seiten
└─ js/
   ├─ i18n.js                             Alle Übersetzungstexte (de/en/ar)
   ├─ common.js                           Sprachumschaltung, Formatierung, Tab-Leiste (Kategorien)
   ├─ coaching.js                         Bewertungs-Karussell, Dialog und Wartelisten-Formular
   ├─ coaching-reviews.js                 Die Bewertungen (Name, Text, Land, Datum)
   └─ *-calculator.js, broker*.js ...     Logik der jeweiligen Rechner/Finder
```

## Startseite, Rechner und Rechtsseiten

Die Startseite (`css/links.css`, `js/links.js`) war bis 2026.12.29 die Linkseite `/links/`.
Rechner, `/brokers/`, `/impressum/` und `/datenschutz/` gehören dazu (`<body class="lt">`): Aussehen und
Bedienung aus `css/links-tools.css` und `js/links-tools.js`, Rechenlogik aus `js/*-calculator.js`.
Alte Seiten (Startseite, `/stuff_i_use/`, `/coaching/`, alte Rechner) sind nicht mehr online,
letzter Stand: `git show 740b1cd:<pfad>`, alte Startseite `git show 21b303c:index.html`.
Adressen: Englisch, ohne "links". Neue Seite: Ordner im passenden Bereich anlegen, danach `node tools/build-sitemap.js`.
Besucherzahlen: `js/links-stats.js` (GoatCounter, ohne Cookies), Auswertung unter `moneywithrami.goatcounter.com`.
Ändert sich daran etwas, auch den Absatz in `/datenschutz/` anpassen.

Zustimmung auf diesen Seiten: `js/links-consent.js`. Rechner-Ergebnisse werden nur nach „Zustimmen“ gespeichert,
„Ablehnen“ schaltet auch die Statistik ab. Workshop- und Coaching-Seiten (`js/consent.js`) sind davon nicht betroffen.

Ladezeit auf diesen Seiten: kleine Schriften `fonts/links-*.woff2` (aus den IBM-Plex-Dateien, nur benötigte Zeichen),
Foto als `img/links/rami-*.avif`. `css/links-base.css` ist `style.css` ohne die großen Schriften und wird von
`node tools/stamp-assets.js` erzeugt, nie von Hand ändern. Die Rechner werden von der Startseite aus vorgeladen (`#warm`).

Hell/Dunkel auf diesen Seiten: `js/links-theme.js` (im `<head>`). Hell ist immer der Start, dunkel nur über den
Schalter. `color-scheme: only light` verhindert, dass Safari (Adaptive Dark Mode) die Seite selbst umfärbt.
Dunkle Farben: Block `[data-theme=dark]` am Ende von `css/links.css` und `css/links-tools.css`.

## Coaching-Seiten und Warteliste

- `/one-on-one-coaching/`: derzeit ausgeblendet und `noindex`, Buchung über Cal.com (`moneywithrami/15min`).
- `/coaching/` (Kleingruppen-Training) ist nicht mehr online und leitet auf `/` weiter.
  Das Formular sendet direkt (normales POST) an Brevo, die Adresse steht im
  `action`-Attribut der Formulare. Brevo leitet danach auf `/coaching/thank-you/`
  und nach dem Klick auf den Bestätigungslink auf `/coaching/confirmed/` weiter
  (im Brevo-Formular eintragen). Double Opt-In ist aktiv.
- Die Bewertungen stehen fest in `js/coaching-reviews.js` (nur Zeilen mit
  "Ja" bei Einverstanden aus der Google-Tabelle). Neue Bewertung: Datei anpassen und
  ggf. die Flagge in `img/flags/` ergänzen.
- **Cookie-Einwilligung:** `js/consent.js` zeigt beim ersten Besuch das Banner (Nur notwendige / Anpassen / Alle akzeptieren) und speichert die Wahl in `localStorage` (`mwr_consent`). Externe Dienste laden erst nach Zustimmung, derzeit nur Cal.com (`js/booking.js`). Eine Analyse-Kategorie erscheint nur, wenn in `consent.js` `ANALYTICS_SRC` gesetzt ist. Der Footer-Link „Cookie-Einstellungen“ wird automatisch überall eingefügt.
- Nach Änderungen an `css/` oder `js/` einmal `node tools/stamp-assets.js` laufen
  lassen, das setzt die `?v=…`-Versionen neu (siehe "Wartung").

Alle URL-Pfade sind bewusst auf Englisch gehalten, unabhängig von der Sprache, die
gerade auf der Seite ausgewählt ist.

## Schriften
Alle Schriften liegen lokal im Ordner `fonts/` und werden über `@font-face` in
`css/style.css` eingebunden, keine Abhängigkeit von Google Fonts.
- **Latein/Zahlen:** IBM Plex Sans, IBM Plex Mono
- **Arabisch:** IBM Plex Sans Arabic (Fließtext), Kufam (Startseiten-Headline); Tajawal nur auf den Coaching-Seiten und in der Startseiten-Einstiegssektion
- **Markenname:** Space Grotesk

Tajawal liegt in den Schnitten 400/500/700 vor (`fonts/tajawal-arabic-*.woff2`), ohne 600.

Alle Schriftdateien sind mit `pyftsubset` auf die tatsächlich im Projekt
verwendeten Zeichen zugeschnitten (siehe frühere Learnings: immer alle
HTML- und JS-Dateien inkl. `broker-data.js` scannen, nicht nur `i18n.js`).

## Farbkontrast
`--purple-strong` und `--orange-strong` sind dunklere Varianten von `--purple`
und `--orange`, die für Text und Buttons mit weißer Schrift verwendet werden,
damit sie WCAG-AA-Kontrast (4.5:1) erreichen. Die ursprünglichen helleren
Farben (`--purple`, `--orange`) bleiben für Hintergründe, Icons und Rahmen
erhalten, wo Kontrastregeln nicht gelten.

## Rechtstexte

`impressum/index.html` und `datenschutz/index.html` enthalten die echten Angaben
(Rami Alhasan, Köln, USt-IdNr.) und sind keine Vorlagen mehr.

Der sichtbare Text beider Seiten kommt wie überall aus `js/i18n.js`. Wird dort
etwas geändert (neuer Dienst, neue Rechtsgrundlage), danach unbedingt
`node tools/sync-html.js` laufen lassen: sonst steht im ausgelieferten HTML
weiter der alte Text, den Suchmaschinen und Besucher ohne JavaScript sehen.

Beide Seiten tragen `class="legal-page"` am `<body>`; Zeilenhöhe, Textfarbe und
Abstände der Absätze stehen gesammelt unter "Impressum & Datenschutz" in
`css/style.css` statt an jedem einzelnen Absatz.

Wird ein neuer externer Dienst eingebunden, gehört er in **drei** Stellen:
Datenschutzerklärung (`privacy…`-Keys), die Aufzählung in `privacyCookiesText`
und als `type="text/plain" data-consent="services"` ins HTML, damit er erst
nach der Einwilligung lädt.

## Eine neue Sektion/Seite hinzufügen

1. Neue Datei `meine-seite.html` anlegen, kopiere Kopf/Nav/Footer aus einer
   bestehenden Seite (`index.html` etc.), damit Branding und Sprache gleich bleiben.
2. Übersetzungen in `js/i18n.js` für **alle drei** Sprachen ergänzen; die Seite
   in die Karten auf der Startseite und in die Schnellnavigation der jeweiligen
   Kategorie eintragen.
3. Eigene `js/meine-seite.js` schreiben, die auf `mwr:langchange` hört, um bei
   Sprachwechsel neu zu rendern (`js/investment-calculator.js` als Vorlage).
4. Skripte am Ende des `<body>` einbinden, Reihenfolge wie auf den anderen Seiten:
   ```html
   <script src="/js/i18n.js"></script>
   <script src="/js/common.js"></script>
   <script src="/js/consent.js"></script>
   <script src="/js/meine-seite.js"></script>
   ```
5. Danach `node tools/sync-html.js && node tools/stamp-assets.js && node tools/build-sitemap.js`
   laufen lassen, das ergänzt Platzhaltertexte, Teilen-Vorschau, Versionen und Sitemap.

Da `common.js` die gewählte Sprache in `localStorage` speichert, merkt sich
die Seite die Sprache auch beim Wechsel zwischen den HTML-Dateien.

## Wartung

Drei kleine Node-Skripte halten Dinge im Einklang, die vorher von Hand gepflegt
wurden und dadurch auseinandergelaufen sind. Alle sind idempotent (mehrfach
ausführen ändert nichts) und können mit `--check` nur prüfen, ohne zu schreiben.

```bash
node tools/sync-html.js       # Platzhaltertexte im HTML + Teilen-Vorschau
node tools/stamp-assets.js    # ?v=<Hash> hinter jede CSS-/JS-Einbindung
node tools/build-sitemap.js   # sitemap.xml aus den vorhandenen Seiten
```

- **sync-html.js** schreibt jeden `data-i18n`-Platzhalter aus den **arabischen**
  Texten in `js/i18n.js`. Jede Seite ist `<html lang="ar">`, und Erstbesucher
  bekommen Arabisch, also muss der ausgelieferte Text arabisch sein. Außerdem
  erzeugt es die Open-Graph-/Twitter-Tags aus `<title>`, `<meta name="description">`
  und dem Canonical derselben Seite. Nach jeder Textänderung laufen lassen.
- **stamp-assets.js** hängt einen Hash des Dateiinhalts an jede CSS-/JS-URL.
  Solange die Datei gleich bleibt, bleibt die URL gleich; ändert sie sich, laden
  Browser garantiert neu. Nach jeder Änderung in `css/` oder `js/` laufen lassen.
- **build-sitemap.js** nimmt jede `index.html` auf, außer sie trägt
  `<meta name="robots" content="noindex…">`. Die Coaching-Seiten bleiben dadurch
  automatisch draußen. `lastmod` kommt aus dem letzten Commit der Datei.

`tools/emails/` enthält die Brevo-Vorlagen für den Workshop: 1 Bestätigung (Double Opt-In), 2 Termin und Link,
3 Erinnerung. Beim Einfügen in Brevo den Block VORSCHAU weglassen (Brevo hat dafür ein eigenes Feld). Vor dem Senden `[DATUM]`, `[UHRZEIT]` und `https://WORKSHOP-LINK` ersetzen.

`tools/og-cover.html` ist die Vorlage für das Vorschaubild beim Teilen; oben in
der Datei steht der Befehl zum Neu-Erzeugen.

## Lokal testen

Einfach im Projektordner einen kleinen lokalen Server starten (Doppelklick auf
die `.html`-Datei funktioniert wegen der `fetch`-freien Struktur zwar auch,
ein Server ist aber sauberer):

```bash
# Python (meistens vorinstalliert)
python3 -m http.server 8000
# dann im Browser: http://localhost:8000
```

Oder mit VS Code: Erweiterung "Live Server" installieren und "Go Live" klicken.

## Bedienbarkeit (common.js)

`js/common.js` übernimmt für alle Seiten: Auswahllisten und Schalter per
Tastatur, Verbindung von `.field-label` mit den Feldern (Screenreader),
Position der Hinweis-Blasen und den Zugriff auf `localStorage` (`Site.store`,
wirft auch bei gesperrtem Speicher keinen Fehler). Neue Rechner brauchen dafür
nur dasselbe Markup (`.field`, `.switch-row`, `.custom-select`).

Gespeicherte Rechner-Ergebnisse (`js/saved-results.js`) liegen in
`localStorage`, nicht mehr in Cookies. Alte Cookies werden beim ersten Besuch
übernommen. `404.html` zeigt GitHub Pages bei unbekannten Adressen.

## Kostenlos hosten

Alle drei Optionen sind kostenlos, brauchen keinen eigenen Server und
unterstützen eigene Domains.

**1. GitHub Pages** (am einfachsten, wenn du schon GitHub nutzt)
1. Neues Repository auf github.com erstellen, alle Dateien hochladen (oder per Git pushen).
2. Repository → Settings → Pages → unter "Branch" `main` und Ordner `/ (root)` wählen → Save.
3. Nach ~1 Minute ist die Seite unter `https://DEIN-NUTZERNAME.github.io/DEIN-REPO/` live.
4. Eigene Domain: unter Pages → "Custom domain" eintragen, DNS beim Domain-Anbieter per CNAME auf `DEIN-NUTZERNAME.github.io` zeigen lassen.

**2. Netlify**
1. Auf netlify.com registrieren.
2. Den `project`-Ordner per Drag & Drop auf die Netlify-Startseite ziehen ("Deploy manually"), fertig, sofort live.
3. Für automatische Updates: stattdessen das GitHub-Repo verbinden ("Import from Git").
4. Eigene Domain unter Site settings → Domain management kostenlos verbinden.

**3. Cloudflare Pages**
1. Auf pages.cloudflare.com registrieren, GitHub-Repo verbinden.
2. Build-Befehl leer lassen (kein Build nötig), Output-Verzeichnis `/` (root).
3. Deploy, Seite ist unter `DEIN-PROJEKT.pages.dev` live, eigene Domain kostenlos möglich.

Alle drei bieten kostenloses HTTPS, unbegrenzten Traffic für so ein statisches
Projekt und automatische Deployments bei jeder Änderung, wenn du sie mit
GitHub verbindest, für den Anfang ist GitHub Pages oder Netlify (Drag & Drop)
am schnellsten eingerichtet.

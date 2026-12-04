# Oberland Elektroanlagen – Website & Konfigurator (Entwurf)

Statischer erster Entwurf im Look der bestehenden Website von Oberland Elektroanlagen. Enthalten sind eine vollständige Landingpage und vier Einstiegskonfiguratoren mit Live-Kostenschätzung.

## Lokal starten

```bash
cd /home/tt/oberland-elektro-konfigurator
python3 -m http.server 8000
```

Danach `http://127.0.0.1:8000/` öffnen.

## GitHub-Pages-Vorschau

Die öffentliche Entwurfsvorschau wird direkt aus dem Branch `main` veröffentlicht:

https://thomastrumpp.github.io/oberland-elektro-konfigurator/

Die Seite ist mit `noindex, nofollow` markiert und soll nicht in Suchmaschinen erscheinen. Änderungen an `index.html`, `assets/` und Co. werden nach einem Push nach `main` automatisch neu veröffentlicht.

## Versandfertige Einzeldatei

`oberland-elektro-konfigurator.html` ist eine vollständig eigenständige Vorschau: CSS, JavaScript, Schriften und alle verwendeten Bilder sind direkt in der HTML eingebettet. Die Datei kann ohne Webserver per Doppelklick geöffnet, per E-Mail oder Messenger verschickt und auf einem beliebigen Rechner offline angesehen werden.

Nach Änderungen an der Quelle neu bauen:

```bash
python3 scripts/build-standalone.py
```

Der Build prüft beim Erzeugen, dass keine externen lokalen Dateiverweise übrig bleiben.

## Konfiguratoren

- **Reparatur:** Problem, Räume, Dringlichkeit, Anlagenalter, Fotos/Notizen, Kontakt
- **Haus & Wohnung:** Neubau/Sanierung, Gebäudetyp, Wohnungszahl bei Mehrfamilienhaus, Fläche, Ausbaustufe, Extras, Zählerschrank, Zeitplan, Pläne, Kontakt
- **Photovoltaik:** Dachfläche oder Wunsch-kWp, Dachform, Ausrichtung, Neigung, Verschattung, Verbrauch, Speicher, Extras, Gerüst, Zählerschrank, Dachfotos, Zeitplan, Kontakt
- **Klima:** Einzel- oder Multisplit, Anzahl Räume, Fläche, Gebäudetyp, Kühlen/Heizen, Dämmung, Außengerät, vorhandene Leitungen, Fotos, Zeitplan, Kontakt

## Preise anpassen

Alle Schätzungen sind **unverbindliche Orientierungswerte inkl. 19 % MwSt.** und liegen zentral in `assets/js/config.js`:

- `repairPricing`
- `installationPricing`
- `pvPricing`
- `klimaPricing`

Die Fragen und Optionen werden ebenfalls dort definiert. Bedingte Schritte verwenden `when: (state) => ...`.

## Dateien

- `index.html` – Landingpage und Konfigurator-Grundgerüst
- `assets/css/style.css` – gesamtes Design und responsive Regeln
- `assets/js/config.js` – Inhalte, Fragebäume, Preise
- `assets/js/app.js` – Navigation, Wizard, Uploads, Review, lokale Speicherung
- `assets/img/` – lokale Motive und Logo
- `assets/fonts/` – lokal eingebundene Schriften

## Wichtig für den Livebetrieb

Der aktuelle Stand ist ein Frontend-Entwurf ohne Backend. Beim Abschluss werden die Angaben nur lokal im Browser gespeichert; zusätzlich wird eine `mailto:`-Anfrage vorbereitet. Es wird nichts automatisch versendet.

Für den Livegang fehlen noch:

- echter Formular-Endpunkt bzw. CRM-Anbindung und Spam-Schutz
- Datenschutzerklärung, Impressum und Cookie-/Consent-Entscheidung
- verbindliche Preisfreigabe durch Salvatore
- Freigabe bzw. Austausch der verwendeten Website-Fotos und des Logos
- Upload-Speicherung und Löschkonzept für hochgeladene Bilder/Pläne
- optionale Analyse- oder Marketing-Tools erst nach Einwilligung


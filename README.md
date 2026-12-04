# Oberland Elektroanlagen – Website & Konfigurator (Entwurf)

Statischer Entwurf im Look der bestehenden Website von Oberland Elektroanlagen. Die Startseite verschmilzt die offizielle Website-Struktur mit dem Konfigurator: Header, Leistungsbänder, Typografie und Kontaktbereich bleiben im Oberland-Look, alle Navigationselemente bleiben auf der Seite. Es gibt keine ausgehenden Links zur offiziellen Website. Der eigenständige, stärker zugespitzte Entwurf bleibt als Konzeptseite erhalten. Enthalten sind vier Einstiegskonfiguratoren mit Live-Kostenschätzung.

## Lokal starten

```bash
cd /home/tt/oberland-elektro-konfigurator
python3 -m http.server 8000
```

Danach `http://127.0.0.1:8000/` öffnen. Die Konzeptseite liegt unter `http://127.0.0.1:8000/konzept.html`.

## GitHub-Pages-Vorschau

Die öffentliche Entwurfsvorschau wird direkt aus dem Branch `main` veröffentlicht:

https://thomastrumpp.github.io/oberland-elektro-konfigurator/

Die Seite ist mit `noindex, nofollow` markiert und soll nicht in Suchmaschinen erscheinen. Änderungen an `index.html`, `assets/` und Co. werden nach einem Push nach `main` automatisch neu veröffentlicht.

## Versandfertige Einzeldateien

- `oberland-integration.html` – Integrationsvorschau im offiziellen Website-Look
- `oberland-elektro-konfigurator.html` – eigenständiger Konzeptentwurf

Beide Dateien sind vollständig eigenständig: CSS, JavaScript, Schriften und alle verwendeten Bilder sind direkt eingebettet. Sie können ohne Webserver per Doppelklick geöffnet, per E-Mail oder Messenger verschickt und offline angesehen werden.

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

## E-Mail-Versand im Testbetrieb

Jede abgeschlossene Anfrage – unabhängig vom gewählten Konfigurator – wird als zusammengefasste E-Mail an **Thomas.Trumpp@gmail.com** übermittelt. Der Versand läuft auf GitHub Pages über den Formular-Dienst **FormSubmit**:

- Die Anfrage wird zusätzlich lokal im Browser gespeichert.
- Ausgefüllte Fotos werden in der Online-Version als Anhang mitgesendet.
- Der Kunde erhält im Erfolgsdialog zusätzlich einen `mailto:`-Button als Backup sowie einen Kopieren-Button.
- Beim allerersten Test muss die Aktivierungsmail von FormSubmit einmal im Postfach von Thomas.Trumpp@gmail.com bestätigt werden. Danach werden alle Anfragen automatisch zugestellt.
- In der reinen Offline-Datei (`file://`) kann FormSubmit nicht senden. Dort öffnet der Abschluss automatisch das E-Mail-Programm mit der fertigen Anfrage; es muss nur noch „Senden“ gedrückt werden.

## Preise anpassen

Alle Schätzungen sind **unverbindliche Orientierungswerte inkl. 19 % MwSt.** und liegen zentral in `assets/js/config.js`:

- `repairPricing`
- `installationPricing`
- `pvPricing`
- `klimaPricing`

Die Fragen und Optionen werden ebenfalls dort definiert. Bedingte Schritte verwenden `when: (state) => ...`.

## Dateien

- `index.html` – Integrationsvorschau im offiziellen Website-Look
- `konzept.html` – eigenständiger Konzeptentwurf
- `assets/css/style.css` – gesamtes Design und responsive Regeln
- `assets/css/integration.css` – Stile für die Einbettung in die offizielle Website
- `assets/js/config.js` – Inhalte, Fragebäume, Preise
- `assets/js/app.js` – Navigation, Wizard, Uploads, Review, lokale Speicherung
- `assets/img/` – lokale Motive und Logo
- `assets/fonts/` – lokal eingebundene Schriften

## Wichtig für den Livebetrieb

Der aktuelle Stand ist ein Frontend-Entwurf. Auf GitHub Pages werden Anfragen über FormSubmit per E-Mail an Thomas.Trumpp@gmail.com weitergeleitet; die Offline-Datei nutzt den E-Mail-Client. Für den Livebetrieb mit Salvatore wird das später auf einen eigenen Formular-Endpunkt bzw. ein CRM umgestellt.

Für den Livegang fehlen noch:

- echter Formular-Endpunkt bzw. CRM-Anbindung und Spam-Schutz
- Datenschutzerklärung, Impressum und Cookie-/Consent-Entscheidung für die echte Website
- verbindliche Preisfreigabe durch Salvatore
- Freigabe bzw. Austausch der verwendeten Website-Fotos und des Logos
- Upload-Speicherung und Löschkonzept für hochgeladene Bilder/Pläne
- optionale Analyse- oder Marketing-Tools erst nach Einwilligung


# Oberland Elektroanlagen – Website & Konfigurator (Entwurf)

Statischer Entwurf im Look der bestehenden Website von Oberland Elektroanlagen. Die Startseite verschmilzt die offizielle Website-Struktur mit dem Konfigurator: Header, Leistungswelt, Typografie und Kontaktbereich bleiben im Oberland-Look, alle Navigationselemente bleiben auf der Seite. Es gibt keine ausgehenden Links zur offiziellen Website. Der eigenständige, stärker zugespitzte Entwurf bleibt als Konzeptseite erhalten. Enthalten sind fünf Einstiegskonfiguratoren mit Live-Kostenschätzung – inklusive des kompletten Serviceportfolios (Netzwerk, Hausgeräte, Beleuchtung, SAT, Lüftung, Alarm, Telefon, DGUV/VDE und CAD).

Die vollständige Leistungswelt der Originalseite ist mit allen sechs Bereichen abgebildet:

1. Kundendienst & EDV-Verkabelung
2. Verkauf & Montage von Haushaltsgeräten
3. Installation · Elektrotechnik · Kundendienst
4. Verkabelungen · CAD · Beleuchtung
5. Prüfungen · Antennen · Geräte
6. Lüftung · Sicherheit · Telefon

Die Motive der Originalseite liegen lokal unter `assets/img/original-*.jpg` und werden ohne externe Bild-URLs eingebunden. Telefonnummern sind nur noch als Text im Impressum und Footer auffindbar; es gibt keine `tel:`-Links oder Anruf-Buttons. Die Seite führt Besucher stattdessen in den Konfigurator.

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

### SEO der Vorschau

Die Vorschau enthält trotz `noindex` alle Signale, die später auf der offiziellen Domain übernommen werden können:

- Keyword- und lokaler Title, Meta-Description, Canonical, Open-Graph- und Twitter-Card-Daten
- eigenes 1200 × 630 Social-Sharing-Bild
- `Electrician`-/`LocalBusiness`-, `WebPage`, `ImageObject`, `WebSite`- und `FAQPage`-JSON-LD
- sichtbarer FAQ-Bereich mit sechs typischen Kundenfragen
- lokale Keyword-Signale für Bad Tölz, Tölzer Oberland und den Landkreis
- Bildabmessungen, Lazy Loading und Preload des Hero-Bildes

Die `noindex`-Markierung bleibt bewusst bestehen: Die GitHub-Vorschau soll nicht mit der offiziellen Website konkurrieren. Für die Live-SEO zählt ausschließlich `https://oberland-elektroanlagen.de/`.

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
- **Service & Technik:** Netzwerk, Haushaltsgeräte, Beleuchtung, SAT, Lüftung, Alarm, Telefon, DGUV/VDE-Prüfung und CAD – jeweils mit passenden Detailfragen und Preisspanne

## E-Mail-Versand im Testbetrieb

Jede abgeschlossene Anfrage – unabhängig vom gewählten Konfigurator – wird als zusammengefasste E-Mail an **Thomas.Trumpp@gmail.com** vorbereitet. Es gibt keinen Formular-Dienst und keine Aktivierungsmail:

- Die Anfrage wird zusätzlich lokal im Browser gespeichert.
- Beim Absenden öffnet sich das E-Mail-Programm mit Empfänger, Betreff und der vollständigen Zusammenfassung.
- Im Erfolgsdialog stehen zusätzlich ein Gmail-Button und ein Kopieren-Button bereit.
- Fotos werden nicht automatisch übertragen. Ihre Dateinamen stehen in der E-Mail; die Bilder müssen vor dem Senden manuell angehängt werden.
- Der Ablauf funktioniert auch in der reinen Offline-Datei (`file://`); dort öffnet sich ebenfalls das E-Mail-Programm.

## Preise anpassen

Alle Schätzungen sind **unverbindliche Brutto-Orientierungswerte** und liegen zentral in `assets/js/config.js`:

- **Preisbasis:** 27 repräsentative Oberland-Angebote aus 2024–2026, ausschließlich anonymisiert ausgewertet. Kunden-, Adress- und Angebotsdaten werden nicht veröffentlicht.
- **Reparatur:** kleine Serviceeinsätze ab ca. 190 €, größere Fehlersuche und mehrere Einsatzorte bis ca. 1.200 € brutto; Notfall- und Altbestandszuschläge sind separat kalkuliert.
- **Installation:** 160–240 €/m² für solide Grundausstattung, 220–340 €/m² für Komfort und 300–480 €/m² für Smart-Home-Ausbau. Das entspricht den anonymisiert ausgewerteten Projektgrößen von rund 21.000–69.000 € netto.
- **Service & Technik:** Preisbänder aus den tatsächlichen Arbeits-, Material- und Fahrzeugpositionen; insbesondere Meisterstunde 69,50 €, Obermonteur 66,50 €, Helfer 59,00 € und Fahrzeugpauschale 12–49 € netto.
- **Photovoltaik:** aktuelle PV-Projekte 2025/2026 mit 1.050–1.420 €/kWp, Speicher 480–650 €/kWh, Gerüst 1.600–2.200 € und Netzanschluss 120–250 €. Kleine Dächer erhalten einen Fixkostenaufschlag. PV auf Wohngebäuden wird mit 0 % MwSt. gerechnet, Gewerbe zzgl. 19 %.
- **Klima:** regionaler Marktvergleich 2026, da im vorliegenden Angebotsbestand keine Klimaanlagen enthalten sind.

Die Preislogik bleibt in diesen Funktionen:

- `repairPricing`
- `installationPricing`
- `pvPricing`
- `klimaPricing`
- `servicePricing`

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

Der aktuelle Stand ist ein Frontend-Entwurf. Anfragen werden über `mailto:` bzw. den Gmail-Compose-Link direkt im Postfach des Besuchers vorbereitet und an Thomas.Trumpp@gmail.com adressiert. Für den Livebetrieb mit Salvatore wird das später auf einen eigenen Formular-Endpunkt bzw. ein CRM umgestellt.

Für den Livegang fehlen noch:

- echter Formular-Endpunkt bzw. CRM-Anbindung und Spam-Schutz
- Datenschutzerklärung, Impressum und Cookie-/Consent-Entscheidung für die echte Website
- verbindliche Preisfreigabe durch Salvatore
- Freigabe bzw. Austausch der verwendeten Website-Fotos und des Logos
- Upload-Speicherung und Löschkonzept für hochgeladene Bilder/Pläne
- optionale Analyse- oder Marketing-Tools erst nach Einwilligung


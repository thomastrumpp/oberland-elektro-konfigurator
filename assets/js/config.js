/* ==========================================================================
   Oberland Elektroanlagen – Konfigurator-Daten & Preislogik
   Preisbasis: anonymisiert ausgewertete Oberland-Angebote 2024–2026.
   Die Werte bleiben unverbindliche Orientierung und werden erst nach einer
   Besichtigung verbindlich. PV auf Wohngebäuden wird mit 0 % MwSt. gerechnet.
   ========================================================================== */

(function () {
  'use strict';

  const num = (value) => {
    if (value === null || value === undefined || value === '') return 0;
    const parsed = Number(String(value).replace(',', '.').replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const round = (value, step = 10) => Math.round(value / step) * step;

  // Eckwerte aus aktuellen Angeboten. Sie dienen als nachvollziehbare
  // Kalibrierung der Preisbänder und werden nicht als Einzelpreise angezeigt.
  const PRICE_BASIS = {
    year: 2026,
    offersAnalyzed: 27,
    period: '2024–2026',
    labor: {
      master: 69.5,
      foreman: 66.5,
      skilled: 53,
      helper: 59,
      apprentice: 48
    },
    transport: {
      local: 12,
      zone2: 35,
      zone3: 49
    }
  };

  const option = (value, label, description, icon, meta) => ({
    value,
    label,
    description,
    icon,
    meta
  });

  const findOption = (step, value) => {
    if (!step || !Array.isArray(step.options)) return null;
    return step.options.find((item) => item.value === value) || null;
  };

  const addLine = (lines, label, detail, min, max) => {
    if (min <= 0 && max <= 0) return;
    lines.push({ label, detail, min: round(min, 5), max: round(max, 5) });
  };

  const repairPricing = (state) => {
    const lines = [];
    const problem = findOption(REPAIR_PROBLEM_STEP, state.problem);

    if (problem && problem.price) {
      addLine(
        lines,
        problem.label,
        problem.priceDetail || 'Montage & Grundmaterial',
        problem.price[0],
        problem.price[1]
      );
    }

    if (state.urgency === 'notfall') {
      addLine(lines, 'Notfall-Einsatz', 'Abend, Wochenende oder sofortige Anfahrt', 120, 280);
    }

    if (state.condition === 'aelter') {
      addLine(lines, 'Altbestand / Sicherheitsprüfung', 'Erschwerte Demontage und Prüfung', 100, 240);
    }

    if (Array.isArray(state.rooms) && state.rooms.length > 2) {
      const extraRooms = state.rooms.length - 2;
      addLine(lines, 'Mehrere Einsatzorte', `${state.rooms.length} Bereiche · zusätzliche Wege und Prüfungen`, extraRooms * 100, extraRooms * 350);
    }

    return {
      lines,
      note: lines.length
        ? 'Basis: 27 repräsentative Oberland-Angebote 2024–2026. Anfahrt im Einsatzgebiet inklusive; Material und tatsächlicher Zeitaufwand werden nach Besichtigung konkretisiert.'
        : 'Wähle zuerst die Art der Reparatur – danach erscheint deine erste Kostenspanne.'
    };
  };

  const installationPricing = (state) => {
    const lines = [];
    const area = num(state.area);
    const scope = findOption(INSTALLATION_SCOPE_STEP, state.scope);
    const building = findOption(INSTALLATION_BUILDING_STEP, state.building);
    const modeFactor = state.mode === 'sanierung' ? 1.18 : 1;
    const buildingFactor = {
      einfamilienhaus: 1,
      reihenhaus: 0.95,
      doppelhaus: 0.98,
      etagenwohnung: 0.84,
      mehrfamilienhaus: 1.04
    }[state.building] || 1;

    if (area > 0 && scope && scope.pricePerSqm) {
      const min = area * scope.pricePerSqm[0] * modeFactor * buildingFactor;
      const max = area * scope.pricePerSqm[1] * modeFactor * buildingFactor;
      addLine(
        lines,
        `Elektroinstallation · ${scope.label}`,
        `${area.toLocaleString('de-DE')} m² · ${state.mode === 'sanierung' ? 'Sanierung' : 'Neubau'} · ${building ? building.label : 'Gebäudetyp offen'}`,
        min,
        max
      );
    }

    const apartments = num(state.apartments);
    if (state.building === 'mehrfamilienhaus' && apartments >= 2) {
      addLine(
        lines,
        'Wohnungsverteiler',
        `${apartments} Wohneinheiten · Unterverteilung & Absicherung`,
        apartments * 650,
        apartments * 1300
      );
    }

    const featurePrices = {
      netzwerk: ['Netzwerk & Multimedia', 'LAN, WLAN-Verkabelung und zentrale Anschlüsse', 1600, 3600],
      smart: ['Smart-Home-Ausbau', 'Szenen, Aktoren und App-Anbindung', 3200, 7500],
      wallbox: ['Wallbox & Ladeinfrastruktur', '11-kW-Wallbox inkl. Anbindung', 1300, 2300],
      pv: ['PV-Vorbereitung', 'Leerrohre, Zählerplatz und Anbindung', 600, 1200],
      alarm: ['Alarmanlage & Sicherheit', 'Zentrale, Melder und Erstinstallation', 1200, 2600],
      aussen: ['Außenbereich', 'Garten, Terrasse, Garage oder Carport', 800, 1800]
    };

    (state.features || []).forEach((feature) => {
      const item = featurePrices[feature];
      if (item) addLine(lines, item[0], item[1], item[2], item[3]);
    });

    if (state.meter === 'erneuern') {
      addLine(lines, 'Zählerschrank erneuern', 'Neuer Verteiler inkl. Absicherung und Beschriftung', 1650, 3200);
    }

    return {
      lines,
      note: lines.length
        ? 'Preisbasis: 27 repräsentative Oberland-Angebote 2024–2026. Bestand, Brandschutz, Ausstattungsniveau und individuelle Wünsche werden im Angebot berücksichtigt.'
        : 'Wähle Projektart, Gebäudetyp und Fläche – dann erscheint die erste Preisspanne.'
    };
  };

  const pvPricing = (state) => {
    const lines = [];
    const area = num(state.roofMeasure && state.roofMeasure.roofArea);
    const desiredKwp = num(state.roofMeasure && state.roofMeasure.desiredKwp);
    const kwp = desiredKwp > 0 ? desiredKwp : area > 0 ? area / 6 : 0;

    if (kwp > 0) {
      const roofFactor = {
        satteldach: 1,
        flachdach: 1.1,
        pultdach: 1.03,
        walmdach: 1.08,
        unbekannt: 1.04
      }[state.roofType] || 1;
      const orientationFactor = {
        sued: 1,
        suedost: 1.03,
        suedwest: 1.03,
        ostwest: 1.08,
        nord: 1.16,
        unbekannt: 1.04
      }[state.orientation] || 1;
      const shadingFactor = {
        keine: 1,
        teilweise: 1.05,
        stark: 1.14,
        unbekannt: 1.03
      }[state.shading] || 1;
      // Kleinere Dächer haben einen höheren Anteil an Fixkosten pro kWp.
      const sizeFactor = kwp < 6 ? 1.18 : kwp < 10 ? 1.08 : 1;
      const baseFactor = roofFactor * orientationFactor * shadingFactor * sizeFactor;

      addLine(
        lines,
        `PV-Anlage · ca. ${kwp.toFixed(1).replace('.', ',')} kWp`,
        desiredKwp > 0 ? 'nach deiner Wunschleistung' : 'aus Dachfläche abgeleitet',
        kwp * 1050 * baseFactor,
        kwp * 1420 * baseFactor
      );

      addLine(lines, 'Netzanschluss & Anmeldung', 'Netzbetreiber-Anmeldung und Inbetriebnahme', 120, 250);
    }

    if (state.storage === 'ja' && kwp > 0) {
      const battery = num(state.battery) || Math.max(5, Math.round(kwp * 0.8));
      addLine(
        lines,
        'Batteriespeicher',
        `${battery.toLocaleString('de-DE')} kWh · inkl. Wechselrichter-Anbindung`,
        battery * 480,
        battery * 650
      );
    }

    const extraPrices = {
      wallbox: ['Wallbox', '11-kW-Ladepunkt inkl. Anbindung', 1200, 1900],
      heatpump: ['Wärmepumpen-Anbindung', 'Messkonzept und Energiemanagement', 900, 1800],
      smartmeter: ['Smart Meter & Energiemanagement', 'Messstellenbetrieb vorbereitet', 350, 850]
    };

    (state.extras || []).forEach((extra) => {
      const item = extraPrices[extra];
      if (item) addLine(lines, item[0], item[1], item[2], item[3]);
    });

    if (state.scaffold === 'stellen') {
      addLine(lines, 'Gerüst', 'Auf- und Abbau für die Dachmontage', 1600, 2200);
    }

    if (state.meter === 'erneuern') {
      addLine(lines, 'Zählerschrank erneuern', 'PV-ready inkl. Absicherung', 1650, 3200);
    }

    return {
      lines,
      note: lines.length
        ? 'Basis: 27 repräsentative Oberland-Angebote 2024–2026, davon aktuelle PV-Projekte. 0 % MwSt. bei Wohngebäuden, Gewerbe zzgl. 19 %. Speicher, Gerüst und Zählerschrank werden transparent separat ausgewiesen.'
        : 'Trage Dachfläche oder Wunschleistung ein – der Preisrahmen aktualisiert sich sofort.'
    };
  };

  const klimaPricing = (state) => {
    const lines = [];
    const isMulti = state.system === 'multisplit';
    const units = isMulti ? num(state.indoorUnits) : 1;
    const buildingFactor = {
      wohnung: 1,
      einfamilienhaus: 1.03,
      gewerbe: 1.08
    }[state.building] || 1;
    const area = num(state.area);
    const areaFactor = area > 90 ? 1.12 : area > 55 ? 1.05 : 1;
    const baseFactor = buildingFactor * areaFactor;

    if (state.system === 'einzel') {
      addLine(lines, 'Split-Klimaanlage · 1 Raum', 'Innengerät, Außengerät und Grundinstallation', 2500 * baseFactor, 4300 * baseFactor);
    }

    if (isMulti && units >= 2) {
      addLine(lines, 'Multisplit · Außengerät', 'Grundgerät und Verteilung für mehrere Räume', 3500 * baseFactor, 5300 * baseFactor);
      addLine(
        lines,
        'Innengeräte',
        `${units} Räume · Montage, Leitungen und Inbetriebnahme`,
        units * 1200 * baseFactor,
        units * 2000 * baseFactor
      );
    }

    if (state.function === 'heizen') {
      addLine(lines, 'Heizbetrieb', 'Heizfunktion, Regelung und Inbetriebnahme', 250, 650);
    }

    if (state.insulation === 'schlecht') {
      addLine(lines, 'Erschwerte Montage', 'Leitungswege, Altbau oder aufwendige Durchbrüche', 250, 700);
    }

    if (state.outdoor === 'fassade') {
      addLine(lines, 'Außengerät an Fassade', 'Halterung, Schwingungsdämpfer und Leitungsführung', 200, 600);
    }

    if (state.outdoor === 'dach') {
      addLine(lines, 'Außengerät auf Dach', 'Halterung, Hub und aufwendige Leitungsführung', 450, 900);
    }

    return {
      lines,
      note: lines.length
        ? 'Basis: regionaler Marktvergleich 2026 und aktuelle Montagekosten. Geräteleistung und Leitungswege werden vor Ort geprüft.'
        : 'Wähle Einzel- oder Multisplit – danach erscheint der passende Preisrahmen.'
    };
  };

  const REPAIR_PROBLEM_STEP = {
    id: 'problem',
    type: 'choice',
    group: 'Problem',
    kicker: 'Reparatur',
    title: 'Was ist <span>los?</span>',
    lead: 'Wähle das, was deinem Problem am nächsten kommt. Wenn du unsicher bist, nimm einfach „Fehlersuche“ – wir grenzen es vor Ort ein.',
    required: true,
    options: [
      option('steckdose', 'Steckdose / Schalter', 'Keine Funktion, lose oder beschädigt', 'plug', '190–390 €'),
      option('leuchte', 'Licht / Leuchte', 'Defekt, flackert oder montiert nicht', 'bulb', '220–450 €'),
      option('fi', 'FI / Sicherung', 'Schalter fällt raus oder bleibt unten', 'shield', '260–540 €'),
      option('verteiler', 'Sicherungskasten', 'Verteiler defekt, veraltet oder voll', 'tools', '450–950 €'),
      option('fehlersuche', 'Unklarer Fehler', 'Strom weg, Geruch oder wiederholt Ausfälle', 'search', '320–780 €'),
      option('sonstiges', 'Etwas anderes', 'Wir prüfen dein Anliegen individuell', 'spark', '190–450 €')
    ]
  };

  REPAIR_PROBLEM_STEP.options.forEach((item) => {
    const match = String(item.meta || '').match(/(\d+)[–-](\d+)/);
    if (match) item.price = [Number(match[1]), Number(match[2])];
  });
  REPAIR_PROBLEM_STEP.options[0].priceDetail = 'inkl. Anfahrt im Einsatzgebiet';
  REPAIR_PROBLEM_STEP.options[1].priceDetail = 'Montage & Grundmaterial';
  REPAIR_PROBLEM_STEP.options[2].priceDetail = 'Prüfung & Austausch';
  REPAIR_PROBLEM_STEP.options[3].priceDetail = 'Kleinere Verteilerarbeiten';
  REPAIR_PROBLEM_STEP.options[4].priceDetail = 'Diagnose & 3–6 Std. Fehlersuche';
  REPAIR_PROBLEM_STEP.options[5].priceDetail = 'Ersteinschätzung, Anfahrt & Material';

  const INSTALLATION_BUILDING_STEP = {
    id: 'building',
    type: 'choice',
    group: 'Gebäude',
    kicker: 'Objekt',
    title: 'Was für ein <span>Gebäude?</span>',
    lead: 'Der Gebäudetyp beeinflusst Verteiler, Leitungswege und den Aufwand pro Quadratmeter.',
    required: true,
    options: [
      option('einfamilienhaus', 'Einfamilienhaus', 'Freistehend, alle Gewerke in einer Hand', 'house'),
      option('reihenhaus', 'Reihenhaus', 'Gemeinsame Wände, kompakte Leitungswege', 'home'),
      option('doppelhaus', 'Doppelhaus', 'Zwei Wohneinheiten unter einem Dach', 'building'),
      option('etagenwohnung', 'Etagenwohnung', 'Wohnung mit zentralem Zählerplatz', 'apartment'),
      option('mehrfamilienhaus', 'Mehrfamilienhaus', 'Mehrere Wohnungen und Unterverteiler', 'blocks')
    ]
  };

  const INSTALLATION_SCOPE_STEP = {
    id: 'scope',
    type: 'choice',
    group: 'Ausstattung',
    kicker: 'Ausbaustufe',
    title: 'Wie viel <span>Elektro?</span>',
    lead: 'Wähle dein gewünschtes Niveau. Du kannst die Ausstattung im nächsten Schritt noch mit einzelnen Extras ergänzen.',
    required: true,
    options: [
      Object.assign(option('basis', 'Sicher & solide', 'Normgerechte Grundinstallation mit zeitgemäßer Absicherung', 'shield'), { pricePerSqm: [160, 240], meta: '160–240 €/m²' }),
      Object.assign(option('komfort', 'Komfort & Zukunft', 'Mehr Anschlüsse, Netzwerk und durchdachte Lichtplanung', 'sliders'), { pricePerSqm: [220, 340], meta: '220–340 €/m²' }),
      Object.assign(option('smart', 'Smart & vernetzt', 'Smarte Steuerung, Szenen und vorbereitete Erweiterungen', 'bolt'), { pricePerSqm: [300, 480], meta: '300–480 €/m²' })
    ]
  };

  const SERVICE_CHOICE_STEP = {
    id: 'service',
    type: 'choice',
    group: 'Leistung',
    kicker: 'Leistungsbereich',
    title: 'Was dürfen wir <span>für dich tun?</span>',
    lead: 'Wähle die passende Leistung aus Salvatores Portfolio. Danach fragt der Konfigurator nur das, was für dein Projekt wirklich wichtig ist.',
    required: true,
    options: [
      option('netzwerk', 'EDV & Netzwerk', 'Cat6/Cat7-Verkabelung, WLAN, Netzwerkschrank oder Störung', 'network', '110–210 €/Anschluss'),
      option('hausgeraete', 'Haushaltsgeräte', 'Verkauf, Montage, Reparatur oder Entsorgung', 'kitchen', 'ab 40 €'),
      option('beleuchtung', 'Beleuchtung & LED', 'Neuplanung, Austausch, Smart Light oder Außenlicht', 'bulb', '65–330 €/Punkt'),
      option('antenne', 'SAT & Antenne', 'SAT-Anlage, Kabelanschluss, TV-Einrichtung oder Störung', 'spark', 'ab 80 €'),
      option('lueftung', 'Lüftungsanlage', 'Dezentrale oder zentrale Lüftung sowie Wartung', 'air', 'ab 150 €'),
      option('alarm', 'Alarmanlage', 'Neuinstallation, Erweiterung oder Wartung', 'shield', 'ab 120 €'),
      option('telefon', 'Telefonanlage', 'Neue Anlage, Erweiterung oder Störungsbehebung', 'phone', 'ab 120 €'),
      option('pruefung', 'DGUV / VDE-Prüfung', 'Geräteprüfung, Anlagenprüfung oder beides', 'check', 'ab 120 €'),
      option('cad', 'CAD & Ausschreibung', 'Elektroplanung, Bestandsaufnahme oder Leistungsverzeichnis', 'compass', 'ab 350 €')
    ]
  };

  const SERVICE_BUILDING_STEP = {
    id: 'serviceBuilding',
    type: 'choice',
    group: 'Projekt',
    kicker: 'Einsatzort',
    title: 'Wo ist der <span>Einsatz?</span>',
    lead: 'Wohnung, Haus oder Gewerbe – so können wir Anfahrt, Zugang und Montage besser einschätzen.',
    required: true,
    options: [
      option('wohnung', 'Wohnung', 'Eigentum oder Mietwohnung', 'apartment'),
      option('einfamilienhaus', 'Haus', 'Einfamilien-, Reihen- oder Doppelhaus', 'house'),
      option('gewerbe', 'Gewerbe / Büro', 'Praxis, Büro, Laden oder Betrieb', 'building')
    ]
  };

  const SERVICE_TIMELINE_STEP = {
    id: 'serviceTimeline',
    type: 'choice',
    group: 'Projekt',
    kicker: 'Zeitplan',
    title: 'Wann soll es <span>losgehen?</span>',
    lead: 'Damit wir den Aufwand und den nächsten Termin passend einplanen können.',
    options: [
      option('sofort', 'So bald wie möglich', 'In den nächsten Tagen oder Wochen', 'clock'),
      option('quartal', 'In 1–3 Monaten', 'Planung läuft bereits', 'calendar'),
      option('spaeter', 'Später in diesem Jahr', 'Noch in der Vorplanung', 'compass')
    ]
  };

  const SERVICE_PHOTO_STEP = {
    id: 'servicePhotos',
    type: 'upload',
    group: 'Unterlagen',
    kicker: 'Bilder & Unterlagen',
    title: 'Zeig uns, <span>worum es geht.</span>',
    lead: 'Fotos vom Raum, Gerät, Verteiler oder der betroffenen Stelle helfen bei der ersten Einschätzung. Alles optional.',
    optional: true,
    accept: 'image/*,.pdf,.dwg',
    maxFiles: 8,
    noteLabel: 'Was sollen wir noch wissen?',
    notePlaceholder: 'z. B. Gerätetyp, gewünschter Standort oder bereits vorhandene Technik.'
  };

  const servicePricing = (state) => {
    const lines = [];

    if (state.service === 'netzwerk') {
      const ports = Math.max(1, num(state.networkPorts));
      if (state.networkScope === 'neu') {
        addLine(lines, 'Netzwerkverkabelung', `${ports} Anschlusspunkte · Cat6/Cat7 inkl. Grundmontage`, ports * 125, ports * 210);
      } else if (state.networkScope === 'erweiterung') {
        addLine(lines, 'Netzwerk erweitern', `${ports} zusätzliche Anschlusspunkte`, ports * 110, ports * 190);
      } else if (state.networkScope === 'wlan') {
        addLine(lines, 'WLAN & Netzwerkoptimierung', 'Messung, Access Points und saubere Einrichtung', 220, 520);
      } else if (state.networkScope === 'stoerung') {
        addLine(lines, 'Netzwerkstörung', 'Messung, Fehlersuche und Instandsetzung', 120, 300);
      } else if (state.networkScope === 'schrank') {
        addLine(lines, 'Netzwerkschrank', 'Montage, Patchfeld, Dokumentation und Beschriftung', 750, 2000);
      }
    }

    if (state.service === 'hausgeraete') {
      const devices = Math.max(1, num(state.hausgeraeteCount));
      if (state.hausgeraeteScope === 'verkauf') {
        addLine(lines, 'Verkauf & Montage', `${devices} Geräte · Montage und Anschluss, Gerätepreis separat`, devices * 120, devices * 280);
      } else if (state.hausgeraeteScope === 'montage') {
        addLine(lines, 'Gerätemontage', `${devices} vorhandene Geräte · Anschluss und Inbetriebnahme`, devices * 100, devices * 220);
      } else if (state.hausgeraeteScope === 'reparatur') {
        addLine(lines, 'Gerätereparatur', `${devices} Geräte · Prüfung, Reparatur und Funktionstest`, devices * 140, devices * 320);
      } else if (state.hausgeraeteScope === 'entsorgung') {
        addLine(lines, 'Altgeräte-Entsorgung', `${devices} Geräte · Abtransport und fachgerechte Entsorgung`, devices * 40, devices * 90);
      }
    }

    if (state.service === 'beleuchtung') {
      const points = Math.max(1, num(state.beleuchtungCount));
      if (state.beleuchtungScope === 'neu') {
        addLine(lines, 'Neue Beleuchtung', `${points} Lichtpunkte · Montage, Anschluss und Einstellung`, points * 105, points * 210);
      } else if (state.beleuchtungScope === 'austausch') {
        addLine(lines, 'Leuchten austauschen', `${points} Lichtpunkte · Demontage und Neuanschluss`, points * 65, points * 135);
      } else if (state.beleuchtungScope === 'smart') {
        addLine(lines, 'Smart Lighting', `${points} Lichtpunkte · smarte Steuerung, Szenen und Einrichtung`, points * 170, points * 330);
      } else if (state.beleuchtungScope === 'aussen') {
        addLine(lines, 'Außenbeleuchtung', `${points} Lichtpunkte · wetterfeste Montage und Anschluss`, points * 120, points * 260);
      }
    }

    if (state.service === 'antenne') {
      const connections = Math.max(1, num(state.antenneCount));
      if (state.antenneScope === 'sat') {
        addLine(lines, 'SAT-Anlage', `${connections} TV-Anschlüsse · Montage, Ausrichtung und Einrichtung`, 420 + (connections - 1) * 70, 860 + (connections - 1) * 140);
      } else if (state.antenneScope === 'kabel') {
        addLine(lines, 'Kabel- & Antennenanschluss', 'Prüfung, Verteiler und Einrichtung der Geräte', 220, 480);
      } else if (state.antenneScope === 'tv') {
        addLine(lines, 'TV einrichten', `${connections} Geräte · Anschluss, Senderliste und Einweisung`, connections * 80, connections * 160);
      } else if (state.antenneScope === 'stoerung') {
        addLine(lines, 'Antennenstörung', 'Signalprüfung, Fehlersuche und Instandsetzung', 120, 300);
      }
    }

    if (state.service === 'lueftung') {
      const units = Math.max(1, num(state.lueftungCount));
      if (state.lueftungScope === 'dezentral') {
        addLine(lines, 'Dezentrale Lüftung', `${units} Geräte · Montage, Anschluss und Inbetriebnahme`, units * 700, units * 1300);
      } else if (state.lueftungScope === 'zentral') {
        addLine(lines, 'Zentrale Lüftungsanlage', 'Planung, Montage und Inbetriebnahme', 4500, 9000);
      } else if (state.lueftungScope === 'wartung') {
        addLine(lines, 'Lüftungswartung', `${units} Anlagen · Filter, Prüfung und Einstellung`, units * 150, units * 350);
      }
    }

    if (state.service === 'alarm') {
      const zones = Math.max(1, num(state.alarmZones));
      if (state.alarmScope === 'neu') {
        addLine(lines, 'Alarmanlage', `${zones} Meldebereiche · Zentrale, Melder und Grundmontage`, 900 + zones * 90, 1900 + zones * 180);
      } else if (state.alarmScope === 'erweiterung') {
        addLine(lines, 'Alarmanlage erweitern', `${zones} zusätzliche Meldebereiche`, 350 + zones * 90, 850 + zones * 180);
      } else if (state.alarmScope === 'wartung') {
        addLine(lines, 'Alarmwartung', 'Prüfung, Batteriewechsel und Funktionstest', 120, 260);
      }
    }

    if (state.service === 'telefon') {
      const extensions = Math.max(1, num(state.telefonExtensions));
      if (state.telefonScope === 'neu') {
        addLine(lines, 'Telefonanlage', `${extensions} Nebenstellen · Einrichtung und Inbetriebnahme`, 650 + extensions * 70, 1600 + extensions * 150);
      } else if (state.telefonScope === 'erweiterung') {
        addLine(lines, 'Telefonanlage erweitern', `${extensions} zusätzliche Nebenstellen`, 280 + extensions * 70, 750 + extensions * 150);
      } else if (state.telefonScope === 'wartung') {
        addLine(lines, 'Telefonservice', 'Prüfung, Konfiguration und Störungsbehebung', 120, 280);
      }
    }

    if (state.service === 'pruefung') {
      const devices = Math.max(1, num(state.pruefungCount));
      if (state.pruefungScope === 'dguv') {
        addLine(lines, 'DGUV-V3-Geräteprüfung', `${devices} Geräte · Prüfung und Dokumentation`, Math.max(120, devices * 12), Math.max(190, devices * 28));
      } else if (state.pruefungScope === 'vde') {
        addLine(lines, 'VDE-Anlagenprüfung', 'Sicht-, Mess- und Funktionsprüfung inkl. Protokoll', 220, 520);
      } else if (state.pruefungScope === 'beides') {
        addLine(lines, 'DGUV & VDE', `${devices} Geräte plus Anlagenprüfung inkl. Dokumentation`, Math.max(300, devices * 12 + 220), Math.max(520, devices * 28 + 520));
      }
    }

    if (state.service === 'cad') {
      const area = Math.max(0, num(state.cadArea));
      if (state.cadScope === 'planung') {
        addLine(lines, 'Elektroplanung', area > 0 ? `${area} m² · Planung und Dokumentation` : 'Planung und Dokumentation', Math.max(450, area * 3), Math.max(850, area * 7));
      } else if (state.cadScope === 'ausschreibung') {
        addLine(lines, 'Ausschreibung', 'Leistungsverzeichnis und Vergabeunterlagen', 650, 1600);
      } else if (state.cadScope === 'bestand') {
        addLine(lines, 'Bestandsaufnahme', area > 0 ? `${area} m² · Aufmaß und CAD-Dokumentation` : 'Aufmaß und CAD-Dokumentation', Math.max(350, area * 1.5), Math.max(650, area * 3.5));
      }
    }

    return {
      lines,
      note: lines.length
        ? 'Basis: 27 repräsentative Oberland-Angebote 2024–2026. Unverbindliche Orientierung inkl. 19 % MwSt.; Anfahrt im Einsatzgebiet, Material und tatsächlicher Aufwand werden nach Besichtigung konkretisiert.'
        : 'Wähle zuerst die Leistung und den gewünschten Umfang – danach erscheint die passende Preisspanne.'
    };
  };

  const services = [
    {
      id: 'reparatur',
      number: '01',
      menuLabel: 'Reparatur',
      cardTitle: 'Reparatur & Service',
      eyebrow: 'Schnell wieder Strom',
      icon: 'wrench',
      visual: 'photo',
      image: 'assets/img/original-installation.jpg',
      imageAlt: 'Elektriker bei der Arbeit am Verteiler',
      description: 'Steckdose ohne Saft, Sicherung raus oder ein Fehler, den niemand findet? Wir grenzen das Problem ein und bringen es sauber in Ordnung.',
      tags: ['Steckdosen', 'Sicherungen', 'Fehlersuche'],
      priceFrom: 'ab 190 €',
      priceLabel: 'Typische Reparatur',
      vatNote: 'Unverbindlich · inkl. 19 % MwSt.',
      benchmark: '27 Oberland-Angebote 2024–2026',
      cta: 'Reparatur starten',
      steps: [
        REPAIR_PROBLEM_STEP,
        {
          id: 'rooms',
          type: 'multi',
          group: 'Problem',
          kicker: 'Einsatzort',
          title: 'Wo tritt das <span>Problem auf?</span>',
          lead: 'Wähle einen oder mehrere Bereiche. So können wir Anfahrt und Material bereits besser einschätzen.',
          min: 1,
          options: [
            option('wohnbereich', 'Wohnzimmer / Flur', 'Wohnbereich', 'sofa'),
            option('kueche', 'Küche', 'Küche & Hausgeräte', 'kitchen'),
            option('bad', 'Bad', 'Feuchtraum', 'droplet'),
            option('schlafzimmer', 'Schlafzimmer', 'Wohnbereich', 'bed'),
            option('keller', 'Keller / Garage', 'Nebenräume', 'box'),
            option('aussen', 'Außenbereich', 'Garten & Fassade', 'sun')
          ]
        },
        {
          id: 'urgency',
          type: 'choice',
          group: 'Problem',
          kicker: 'Dringlichkeit',
          title: 'Wie <span>dringend?</span>',
          lead: 'Damit wir den Einsatz richtig einplanen können.',
          required: true,
          options: [
            option('notfall', 'Sofort / Notfall', 'Stromausfall, Brandgeruch oder akute Gefahr', 'alert', '+ 120–280 €'),
            option('zeitnah', 'Innerhalb 48 Stunden', 'Wichtig, aber kein akuter Notfall', 'clock'),
            option('planbar', 'Planbar', 'In den nächsten Tagen oder Wochen', 'calendar')
          ]
        },
        {
          id: 'condition',
          type: 'choice',
          group: 'Gebäude',
          kicker: 'Bestand',
          title: 'Wie alt ist die <span>Anlage?</span>',
          lead: 'Bei älteren Anlagen brauchen wir oft mehr Zeit für Prüfung und sichere Demontage.',
          options: [
            option('neu', 'Unter 20 Jahre', 'Standardsicherung vorhanden', 'check'),
            option('aelter', 'Älter als 20 Jahre', 'Altbau oder gewachsene Anlage', 'history', '+ 100–240 €'),
            option('unklar', 'Weiß ich nicht', 'Wir prüfen den Bestand vor Ort', 'search')
          ]
        },
        {
          id: 'documents',
          type: 'upload',
          group: 'Details',
          kicker: 'Bilder & Notizen',
          title: 'Zeig uns, <span>was du siehst.</span>',
          lead: 'Ein Foto vom Verteiler, der Steckdose oder der Fehlerstelle hilft uns oft mehr als zehn Worte. Optional kannst du noch etwas ergänzen.',
          optional: true,
          accept: 'image/*,.pdf',
          maxFiles: 6,
          noteLabel: 'Was sollen wir noch wissen?',
          notePlaceholder: 'z. B. Die Sicherung fällt immer beim Backofen raus.'
        },
        {
          id: 'contact',
          type: 'contact',
          group: 'Kontakt',
          kicker: 'Kontaktdaten',
          title: 'Wohin dürfen wir <span>zurückrufen?</span>',
          lead: 'Damit Salvatore sich persönlich bei dir melden und offene Fragen direkt klären kann.',
          required: true
        },
        {
          id: 'review',
          type: 'review',
          kicker: 'Fertig',
          title: 'Passt <span>alles?</span>',
          lead: 'Prüfe deine Angaben noch einmal. Du kannst jeden Punkt direkt korrigieren, bevor du die Anfrage zusammenstellst.'
        }
      ],
      pricing: repairPricing,
      priceLine: 'Reparatur & Service'
    },
    {
      id: 'installation',
      number: '02',
      menuLabel: 'Haus & Wohnung',
      cardTitle: 'Elektroinstallation',
      eyebrow: 'Neubau & Sanierung',
      icon: 'bolt',
      visual: 'photo',
      image: 'assets/img/original-einbau.jpg',
      imageAlt: 'Moderne Schalter und Steckdosen für die Elektroinstallation',
      description: 'Vom einzelnen Raum bis zum Mehrfamilienhaus: Elektroplanung, Leitungen, Verteiler und smarte Ausstattung – sauber geplant und dokumentiert.',
      tags: ['Neubau', 'Sanierung', 'Smart Home'],
      priceFrom: '160–480 €/m²',
      priceLabel: 'Je nach Ausbau',
      vatNote: 'Unverbindlich · inkl. 19 % MwSt.',
      benchmark: '27 Oberland-Angebote 2024–2026',
      cta: 'Installation planen',
      steps: [
        {
          id: 'mode',
          type: 'choice',
          group: 'Projekt',
          kicker: 'Projektart',
          title: 'Neubau oder <span>Sanierung?</span>',
          lead: 'Damit wir wissen, ob wir auf einer leeren Baustelle planen oder den Bestand sicher integrieren müssen.',
          required: true,
          options: [
            option('neubau', 'Neubau', 'Leerrohre, Leitungen und Verteiler von Anfang an', 'building'),
            option('sanierung', 'Sanierung', 'Bestand prüfen, modernisieren und erweitern', 'refresh')
          ]
        },
        INSTALLATION_BUILDING_STEP,
        {
          id: 'apartments',
          type: 'number',
          group: 'Gebäude',
          kicker: 'Mehrfamilienhaus',
          title: 'Wie viele <span>Wohnungen?</span>',
          lead: 'Die Anzahl der Wohneinheiten bestimmt den Aufwand für Unterverteiler und Zählerplätze.',
          when: (state) => state.building === 'mehrfamilienhaus',
          required: true,
          unit: 'Wohnungen',
          min: 2,
          max: 60,
          step: 1,
          quickPicks: [2, 4, 6, 8, 12, 20],
          placeholder: '4'
        },
        {
          id: 'area',
          type: 'number',
          group: 'Gebäude',
          kicker: 'Fläche',
          title: 'Wie groß ist die <span>Fläche?</span>',
          lead: 'Eine grobe Schätzung reicht. Bei einem Mehrfamilienhaus kannst du die gesamte Wohnfläche eintragen.',
          required: true,
          unit: 'm²',
          min: 20,
          max: 2000,
          step: 10,
          quickPicks: [70, 110, 150, 220, 400],
          placeholder: 'z. B. 140'
        },
        INSTALLATION_SCOPE_STEP,
        {
          id: 'features',
          type: 'multi',
          group: 'Ausstattung',
          kicker: 'Extras',
          title: 'Was soll <span>mit rein?</span>',
          lead: 'Mehrere Punkte möglich. Wenn etwas nicht dabei ist, einfach überspringen.',
          optional: true,
          options: [
            option('netzwerk', 'Netzwerk & Multimedia', 'LAN, WLAN und zentrale Anschlüsse', 'network'),
            option('smart', 'Smart Home', 'Szenen, Aktoren und App-Steuerung', 'sliders'),
            option('wallbox', 'Wallbox', 'Ladepunkt für dein E-Auto', 'car'),
            option('pv', 'PV-Vorbereitung', 'Leerrohre und Zählerplatz für Solar', 'sun'),
            option('alarm', 'Alarmanlage', 'Sicherheit für Haus und Nebengebäude', 'shield'),
            option('aussen', 'Außenbereich', 'Garten, Terrasse, Garage oder Carport', 'sun')
          ]
        },
        {
          id: 'meter',
          type: 'choice',
          group: 'Ausstattung',
          kicker: 'Technikraum',
          title: 'Wie sieht der <span>Zählerschrank</span> aus?',
          lead: 'Ein neuer Verteiler ist nicht immer nötig – bei älteren Anlagen aber oft die sicherste Lösung.',
          options: [
            option('vorhanden', 'Vorhanden & ausreichend', 'Platz und Technik passen', 'check'),
            option('erneuern', 'Muss erneuert werden', 'Veraltet oder zu klein', 'tools', '+ 1.650–3.200 €'),
            option('unklar', 'Weiß ich nicht', 'Wir prüfen den Bestand vor Ort', 'search')
          ]
        },
        {
          id: 'timeline',
          type: 'choice',
          group: 'Projekt',
          kicker: 'Zeitplan',
          title: 'Wann soll es <span>losgehen?</span>',
          lead: 'So können wir den ersten Termin passend vorbereiten.',
          options: [
            option('sofort', 'So bald wie möglich', 'In den nächsten Wochen', 'clock'),
            option('quartal', 'In 1–3 Monaten', 'Planung läuft bereits', 'calendar'),
            option('spaeter', 'Später in diesem Jahr', 'Noch in der Vorplanung', 'compass')
          ]
        },
        {
          id: 'documents',
          type: 'upload',
          group: 'Unterlagen',
          kicker: 'Pläne & Bilder',
          title: 'Hast du <span>Pläne?</span>',
          lead: 'Grundriss, Baubeschreibung oder ein Foto vom Verteiler helfen bei der ersten Einschätzung. Alles optional.',
          optional: true,
          accept: 'image/*,.pdf,.dwg',
          maxFiles: 8,
          noteLabel: 'Noch etwas für die Planung?',
          notePlaceholder: 'z. B. Es sollen später zwei Wallboxen ergänzt werden.'
        },
        {
          id: 'contact',
          type: 'contact',
          group: 'Kontakt',
          kicker: 'Kontaktdaten',
          title: 'Lass uns <span>sprechen.</span>',
          lead: 'Ein kurzer Rückruf klärt meist mehr als viele Formulare. Deine Daten bleiben in diesem Entwurf lokal.',
          required: true
        },
        {
          id: 'review',
          type: 'review',
          kicker: 'Fertig',
          title: 'Dein <span>Elektroprojekt.</span>',
          lead: 'Prüfe die Angaben und den Preisrahmen. Jeder Punkt lässt sich direkt anpassen.'
        }
      ],
      pricing: installationPricing,
      priceLine: 'Elektroinstallation'
    },
    {
      id: 'photovoltaik',
      number: '03',
      menuLabel: 'Photovoltaik',
      cardTitle: 'Photovoltaik',
      eyebrow: 'Sonne zu Hause',
      icon: 'sun',
      visual: 'pv',
      description: 'Dachfläche, Speicher und Eigenverbrauch clever kombinieren. Wir schätzen Größe und Preisrahmen – ohne Verkaufsdruck.',
      tags: ['Dachanlage', 'Speicher', 'Wallbox'],
      priceFrom: '1.050–1.420 €/kWp',
      priceLabel: 'Zzgl. Speicher & Gerüst',
      vatNote: 'Unverbindlich · 0 % MwSt. bei Wohngebäuden; Gewerbe zzgl. 19 %',
      benchmark: 'PV-Projekte 2025/2026',
      cta: 'PV-Anlage konfigurieren',
      steps: [
        {
          id: 'roofMeasure',
          type: 'measure',
          group: 'Dach & Anlage',
          kicker: 'Dimension',
          title: 'Wie viel <span>Dach</span> ist da?',
          lead: 'Eine grobe Fläche genügt. Wenn du deine Wunschleistung kennst, kannst du sie direkt eintragen – sonst rechnen wir mit ca. 6 m² pro kWp.',
          required: true,
          fields: [
            { key: 'roofArea', label: 'Dachfläche', unit: 'm²', min: 10, max: 500, step: 5, quickPicks: [30, 50, 70, 100, 150], placeholder: 'z. B. 80' },
            { key: 'desiredKwp', label: 'Wunschleistung (optional)', unit: 'kWp', min: 2, max: 30, step: 0.5, quickPicks: [5, 8, 10, 12, 15], placeholder: 'z. B. 10' }
          ],
          hint: '<strong>Faustregel:</strong> Etwa 5–7 m² Dachfläche ergeben 1 kWp. Bei 80 m² sind rund 13 kWp möglich.'
        },
        {
          id: 'roofType',
          type: 'choice',
          group: 'Dach & Anlage',
          kicker: 'Dachform',
          title: 'Welche <span>Dachform?</span>',
          lead: 'Auf den meisten Dächern gibt es eine saubere Lösung – die Form beeinflusst Montage und Unterkonstruktion.',
          required: true,
          options: [
            option('satteldach', 'Satteldach', 'Zwei schräge Dachflächen', 'house'),
            option('pultdach', 'Pultdach', 'Eine schräge Dachfläche', 'roof'),
            option('flachdach', 'Flachdach', 'Aufständerung auf dem Dach', 'building'),
            option('walmdach', 'Walmdach', 'Schräge Flächen in mehrere Richtungen', 'home'),
            option('unbekannt', 'Weiß ich nicht', 'Wir klären es mit den Fotos', 'search')
          ]
        },
        {
          id: 'orientation',
          type: 'choice',
          group: 'Dach & Anlage',
          kicker: 'Ausrichtung',
          title: 'Wohin zeigt das <span>Dach?</span>',
          lead: 'Süd ist ideal, aber auch Ost-West-Dächer liefern heute sehr gute Erträge.',
          options: [
            option('sued', 'Süd', 'Die klassische Sonnenseite', 'sun'),
            option('suedost', 'Südost / Südwest', 'Sehr gute Erträge', 'sun'),
            option('ostwest', 'Ost / West', 'Gleichmäßigere Erzeugung über den Tag', 'sun'),
            option('nord', 'Nord', 'Meist nur mit besonderer Planung sinnvoll', 'compass'),
            option('unbekannt', 'Weiß ich nicht', 'Wir prüfen es anhand der Adresse', 'search')
          ]
        },
        {
          id: 'pitch',
          type: 'choice',
          group: 'Dach & Anlage',
          kicker: 'Dachneigung',
          title: 'Wie steil ist das <span>Dach?</span>',
          lead: 'Für die Montage und die Ertragsprognose hilft uns die ungefähre Neigung.',
          options: [
            option('flach', 'Flach', '0–10°', 'roof'),
            option('mittel', 'Mittel', '10–30°', 'roof'),
            option('steil', 'Steil', '30–45°', 'roof'),
            option('sehrsteil', 'Sehr steil', 'Über 45°', 'roof'),
            option('unbekannt', 'Weiß ich nicht', 'Wir schätzen es vor Ort', 'search')
          ]
        },
        {
          id: 'shading',
          type: 'choice',
          group: 'Dach & Anlage',
          kicker: 'Verschattung',
          title: 'Gibt es <span>Schatten?</span>',
          lead: 'Bäume, Schornsteine oder Nachbargebäude können den Ertrag beeinflussen.',
          options: [
            option('keine', 'Kaum / keine', 'Freie Sicht auf die Sonne', 'sun'),
            option('teilweise', 'Teilweise', 'Einzelne Bäume oder Gebäudeteile', 'cloud'),
            option('stark', 'Deutlich verschattet', 'Große Teile des Daches', 'cloud-rain'),
            option('unbekannt', 'Weiß ich nicht', 'Fotos oder Vor-Ort-Termin klären es', 'search')
          ]
        },
        {
          id: 'consumption',
          type: 'choice',
          group: 'Verbrauch & Speicher',
          kicker: 'Eigenverbrauch',
          title: 'Wie viel Strom <span>verbraucht ihr?</span>',
          lead: 'Der Verbrauch entscheidet, wie sinnvoll ein Speicher ist.',
          options: [
            option('klein', 'Bis 2.500 kWh', '1–2 Personen', 'user'),
            option('mittel', '2.500–4.500 kWh', '2–3 Personen', 'users'),
            option('hoch', '4.500–7.000 kWh', 'Familie mit Wärmepumpe oder E-Auto', 'house'),
            option('sehrhoch', 'Über 7.000 kWh', 'Hoher Verbrauch oder Gewerbe', 'building'),
            option('unklar', 'Weiß ich nicht', 'Wir schätzen es gemeinsam', 'search')
          ]
        },
        {
          id: 'storage',
          type: 'choice',
          group: 'Verbrauch & Speicher',
          kicker: 'Batterie',
          title: 'Speicher <span>gewünscht?</span>',
          lead: 'Ein Speicher erhöht den Eigenverbrauch, kostet aber zusätzlich. Wir sagen dir ehrlich, was sich lohnt.',
          required: true,
          options: [
            option('ja', 'Ja, bitte mitdenken', 'Strom auch abends nutzen', 'battery'),
            option('nein', 'Nein, erstmal ohne', 'Kosten später prüfen', 'bolt'),
            option('offen', 'Beratung gewünscht', 'Ich möchte eine Empfehlung', 'message')
          ]
        },
        {
          id: 'battery',
          type: 'number',
          group: 'Verbrauch & Speicher',
          kicker: 'Speichergröße',
          title: 'Wie groß soll der <span>Speicher</span> sein?',
          lead: 'Wenn du unsicher bist: leer lassen. Wir dimensionieren den Speicher passend zur Anlage und zum Verbrauch.',
          when: (state) => state.storage === 'ja',
          optional: true,
          unit: 'kWh',
          min: 3,
          max: 30,
          step: 1,
          quickPicks: [5, 8, 10, 12, 15],
          placeholder: 'ca. 8'
        },
        {
          id: 'extras',
          type: 'multi',
          group: 'Ausstattung',
          kicker: 'Mehr Wert',
          title: 'Noch <span>Extras?</span>',
          lead: 'Wallbox, Wärmepumpe und Energiemanagement lassen sich gut mit Photovoltaik kombinieren.',
          optional: true,
          options: [
            option('wallbox', 'Wallbox', 'E-Auto mit eigenem Solarstrom laden', 'car'),
            option('heatpump', 'Wärmepumpe', 'Heizen und Kühlen mit PV-Strom', 'thermometer'),
            option('smartmeter', 'Smart Meter / EMS', 'Energieflüsse sichtbar und steuerbar', 'sliders')
          ]
        },
        {
          id: 'scaffold',
          type: 'choice',
          group: 'Ausstattung',
          kicker: 'Montage',
          title: 'Wie steht es ums <span>Gerüst?</span>',
          lead: 'Für eine sichere Dachmontage ist ein Gerüst oft notwendig.',
          options: [
            option('vorhanden', 'Gerüst ist vorhanden', 'Kann mitgenutzt werden', 'check'),
            option('stellen', 'Bitte mitplanen', 'Gerüst inkl. Auf- und Abbau', 'tools', '+ 1.600–2.200 €'),
            option('unklar', 'Weiß ich nicht', 'Wir prüfen es vor Ort', 'search')
          ]
        },
        {
          id: 'meter',
          type: 'choice',
          group: 'Ausstattung',
          kicker: 'Zählerplatz',
          title: 'Ist der <span>Zählerschrank</span> bereit?',
          lead: 'Moderne PV-Anlagen brauchen ausreichend Platz und eine saubere Netzanbindung.',
          options: [
            option('vorhanden', 'Ja, ausreichend', 'Platz und Technik passen', 'check'),
            option('erneuern', 'Nein, erneuern', 'Veraltet oder zu klein', 'tools', '+ 1.650–3.200 €'),
            option('unklar', 'Weiß ich nicht', 'Wir prüfen es anhand der Fotos', 'search')
          ]
        },
        {
          id: 'roofPhotos',
          type: 'upload',
          group: 'Unterlagen',
          kicker: 'Bilder vom Dach',
          title: 'Zeig uns dein <span>Dach.</span>',
          lead: 'Am hilfreichsten sind 2–4 Fotos: Dachfläche, Schornstein, Zählerschrank und ein Bild aus der Entfernung.',
          optional: true,
          accept: 'image/*,.pdf',
          maxFiles: 8,
          noteLabel: 'Was müssen wir wissen?',
          notePlaceholder: 'z. B. Das Dach ist von 1998, ein Baum steht im Südwesten.'
        },
        {
          id: 'timeline',
          type: 'choice',
          group: 'Projekt',
          kicker: 'Zeitplan',
          title: 'Wann soll die Anlage <span>ans Netz?</span>',
          lead: 'So können wir die Planung und einen möglichen Termin vorbereiten.',
          options: [
            option('sofort', 'So bald wie möglich', 'In den nächsten Wochen', 'clock'),
            option('quartal', 'In 1–3 Monaten', 'Planung läuft', 'calendar'),
            option('spaeter', 'Später in diesem Jahr', 'Noch in der Vorplanung', 'compass')
          ]
        },
        {
          id: 'contact',
          type: 'contact',
          group: 'Kontakt',
          kicker: 'Kontaktdaten',
          title: 'Bereit für <span>Sonnenstrom?</span>',
          lead: 'Salvatore meldet sich persönlich mit den nächsten sinnvollen Schritten.',
          required: true
        },
        {
          id: 'review',
          type: 'review',
          kicker: 'Fertig',
          title: 'Dein <span>PV-Projekt.</span>',
          lead: 'Prüfe Dach, Speicher und Preisrahmen. Jeder Punkt ist noch änderbar.'
        }
      ],
      pricing: pvPricing,
      priceLine: 'Photovoltaik'
    },
    {
      id: 'klima',
      number: '04',
      menuLabel: 'Klima',
      cardTitle: 'Klimaanlagen',
      eyebrow: 'Kühler Kopf im Sommer',
      icon: 'snowflake',
      visual: 'climate',
      description: 'Einzelraum oder Multisplit: leise, effizient und sauber integriert. Wir planen Innengeräte, Leitungswege und Außengerät passend zum Gebäude.',
      tags: ['Single Split', 'Multisplit', 'Heizen & Kühlen'],
      priceFrom: 'ab 2.500 €',
      priceLabel: 'Komplett montiert',
      vatNote: 'Unverbindlich · inkl. 19 % MwSt.',
      benchmark: 'Regionaler Marktvergleich 2026',
      cta: 'Klima konfigurieren',
      steps: [
        {
          id: 'system',
          type: 'choice',
          group: 'Projekt',
          kicker: 'System',
          title: 'Ein Raum oder <span>mehrere?</span>',
          lead: 'Ein Einzelgerät ist die einfache Lösung. Multisplit kühlt mehrere Räume mit einem Außengerät.',
          required: true,
          options: [
            option('einzel', 'Einzelzimmer', 'Eine Split-Anlage für einen Raum', 'snowflake'),
            option('multisplit', 'Mehrere Zimmer', 'Multisplit mit einem Außengerät', 'air')
          ]
        },
        {
          id: 'indoorUnits',
          type: 'number',
          group: 'Projekt',
          kicker: 'Innengeräte',
          title: 'Wie viele <span>Räume?</span>',
          lead: 'Jeder Raum bekommt ein eigenes Innengerät. Die genaue Größe planen wir gemeinsam.',
          when: (state) => state.system === 'multisplit',
          required: true,
          unit: 'Räume',
          min: 2,
          max: 8,
          step: 1,
          quickPicks: [2, 3, 4, 5, 6],
          placeholder: 'z. B. 3'
        },
        {
          id: 'area',
          type: 'number',
          group: 'Projekt',
          kicker: 'Fläche',
          title: 'Wie groß ist die <span>zu kühlende Fläche?</span>',
          lead: 'Die Gesamtfläche hilft bei der ersten Auslegung der Anlage.',
          required: true,
          unit: 'm²',
          min: 10,
          max: 400,
          step: 5,
          quickPicks: [20, 35, 50, 80, 120],
          placeholder: 'z. B. 55'
        },
        {
          id: 'building',
          type: 'choice',
          group: 'Gebäude',
          kicker: 'Objekt',
          title: 'Wo wird die Anlage <span>montiert?</span>',
          lead: 'Wohnung, Haus oder Gewerbe – vor allem der Weg zum Außengerät ist entscheidend.',
          required: true,
          options: [
            option('wohnung', 'Wohnung', 'Mietwohnung oder Eigentumswohnung', 'apartment'),
            option('einfamilienhaus', 'Einfamilienhaus', 'Haus mit eigenem Außenbereich', 'house'),
            option('gewerbe', 'Gewerbe / Büro', 'Praxen, Büros oder Ladenflächen', 'building')
          ]
        },
        {
          id: 'function',
          type: 'choice',
          group: 'Rahmenbedingungen',
          kicker: 'Funktion',
          title: 'Nur kühlen oder auch <span>heizen?</span>',
          lead: 'Moderne Split-Geräte können in der Übergangszeit sehr effizient heizen.',
          options: [
            option('kuehlen', 'Nur kühlen', 'Klassische Klimafunktion', 'snowflake'),
            option('heizen', 'Kühlen & heizen', 'Wärmepumpenfunktion inklusive', 'thermometer', '+ 250–650 €')
          ]
        },
        {
          id: 'insulation',
          type: 'choice',
          group: 'Rahmenbedingungen',
          kicker: 'Gebäudehülle',
          title: 'Wie gut ist das Gebäude <span>gedämmt?</span>',
          lead: 'Bei älteren Fenstern und wenig Dämmung braucht die Anlage mehr Leistung oder mehr Montageaufwand.',
          options: [
            option('gut', 'Gut gedämmt', 'Neubau oder modernisiert', 'check'),
            option('mittel', 'Durchschnittlich', 'Solider Bestand', 'home'),
            option('schlecht', 'Älterer Bestand', 'Einfache Fenster, wenig Dämmung', 'tools')
          ]
        },
        {
          id: 'outdoor',
          type: 'choice',
          group: 'Rahmenbedingungen',
          kicker: 'Außengerät',
          title: 'Wohin soll das <span>Außengerät?</span>',
          lead: 'Balkon, Fassade oder Dach – die Position bestimmt Halterung und Leitungsweg.',
          options: [
            option('balkon', 'Balkon / Terrasse', 'Kurzer Weg, oft einfache Montage', 'home'),
            option('fassade', 'Fassade', 'Halterung an der Außenwand', 'building'),
            option('garten', 'Garten / Boden', 'Ebenerdige Aufstellung', 'sun'),
            option('dach', 'Dach / Dachboden', 'Aufwendigerer Transport', 'roof'),
            option('unklar', 'Weiß ich nicht', 'Wir finden die beste Position', 'search')
          ]
        },
        {
          id: 'lines',
          type: 'choice',
          group: 'Rahmenbedingungen',
          kicker: 'Leitungen',
          title: 'Gibt es schon <span>Leitungen?</span>',
          lead: 'Vorhandene Kältemittelleitungen oder Leerrohre können den Aufwand reduzieren.',
          options: [
            option('ja', 'Ja, vorhanden', 'Anschluss kann mitgenutzt werden', 'check'),
            option('nein', 'Nein, neu verlegen', 'Leitungen werden neu geplant', 'tools'),
            option('unklar', 'Weiß ich nicht', 'Wir prüfen es vor Ort', 'search')
          ]
        },
        {
          id: 'photos',
          type: 'upload',
          group: 'Unterlagen',
          kicker: 'Bilder',
          title: 'Zeig uns die <span>Räume.</span>',
          lead: 'Ein Foto vom Raum, der Außenwand und dem gewünschten Standort hilft bei der ersten Einschätzung.',
          optional: true,
          accept: 'image/*,.pdf',
          maxFiles: 6,
          noteLabel: 'Was ist dir wichtig?',
          notePlaceholder: 'z. B. Das Gerät soll möglichst leise sein und die Wandfarbe weiß.'
        },
        {
          id: 'timeline',
          type: 'choice',
          group: 'Projekt',
          kicker: 'Zeitplan',
          title: 'Wann soll es <span>kühl werden?</span>',
          lead: 'Damit wir den Termin passend zur Saison vorbereiten können.',
          options: [
            option('sofort', 'So bald wie möglich', 'Vor der nächsten Hitzeperiode', 'clock'),
            option('quartal', 'In 1–3 Monaten', 'Planung läuft', 'calendar'),
            option('spaeter', 'Später in diesem Jahr', 'Noch in der Vorplanung', 'compass')
          ]
        },
        {
          id: 'contact',
          type: 'contact',
          group: 'Kontakt',
          kicker: 'Kontaktdaten',
          title: 'Lass uns <span>kühl planen.</span>',
          lead: 'Salvatore prüft deine Angaben und meldet sich persönlich mit den nächsten Schritten.',
          required: true
        },
        {
          id: 'review',
          type: 'review',
          kicker: 'Fertig',
          title: 'Dein <span>Klimaplan.</span>',
          lead: 'Prüfe Räume, Montage und Preisrahmen. Jeder Punkt lässt sich noch ändern.'
        }
      ],
      pricing: klimaPricing,
      priceLine: 'Klimaanlage'
    },
    {
      id: 'service-technik',
      number: '05',
      menuLabel: 'Service & Technik',
      cardTitle: 'Service & Technik',
      eyebrow: 'Netzwerk · Geräte · Sicherheit',
      icon: 'tools',
      visual: 'photo',
      wide: true,
      image: 'assets/img/original-messung.jpg',
      imageAlt: 'Elektrotechniker von Oberland Elektroanlagen bei der Prüfung einer Anlage',
      description: 'EDV-Verkabelung, Haushaltsgeräte, Beleuchtung, SAT, Lüftung, Alarm, Telefon, Prüfungen und CAD-Planung: Salvatores komplettes Leistungsportfolio – jetzt direkt konfigurierbar.',
      tags: ['Netzwerk', 'Hausgeräte', 'Licht', 'Prüfung'],
      priceFrom: 'ab 40 €',
      priceLabel: 'Weitere Leistungen',
      vatNote: 'Unverbindlich · inkl. 19 % MwSt.',
      benchmark: '27 Oberland-Angebote 2024–2026',
      cta: 'Leistung konfigurieren',
      steps: [
        SERVICE_CHOICE_STEP,
        {
          id: 'networkScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'EDV & Netzwerk',
          title: 'Was ist am <span>Netzwerk?</span>',
          lead: 'Ob neue Verkabelung, WLAN oder eine Störung: Wähle den passenden Anlass.',
          when: (state) => state.service === 'netzwerk',
          required: true,
          options: [
            option('neu', 'Neue Verkabelung', 'Cat6/Cat7 für Neubau, Sanierung oder Büro', 'network', '125–210 €/Anschluss'),
            option('erweiterung', 'Netzwerk erweitern', 'Zusätzliche Dosen, Access Points oder Patchfeld', 'plug', '110–190 €/Anschluss'),
            option('wlan', 'WLAN optimieren', 'Ausleuchtung, Access Points und Einrichtung', 'bolt', '220–520 €'),
            option('stoerung', 'Störung beheben', 'Kein Internet, Ausfälle oder langsame Verbindung', 'search', '120–300 €'),
            option('schrank', 'Netzwerkschrank', 'Montage, Patchfeld und saubere Dokumentation', 'box', '750–2.000 €')
          ]
        },
        {
          id: 'networkPorts',
          type: 'number',
          group: 'Umfang',
          kicker: 'Netzwerkanschlüsse',
          title: 'Wie viele <span>Anschlüsse?</span>',
          lead: 'Zähle die gewünschten Netzwerkdosen oder Anschlusspunkte. Eine grobe Zahl reicht.',
          when: (state) => state.service === 'netzwerk' && ['neu', 'erweiterung'].includes(state.networkScope),
          required: true,
          unit: 'Anschlüsse',
          min: 1,
          max: 80,
          step: 1,
          quickPicks: [2, 4, 6, 8, 12, 20],
          placeholder: 'z. B. 6'
        },
        {
          id: 'hausgeraeteScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Haushaltsgeräte',
          title: 'Was soll mit dem <span>Gerät passieren?</span>',
          lead: 'Wir übernehmen Verkauf, Montage, Reparatur und die Entsorgung des Altgeräts.',
          when: (state) => state.service === 'hausgeraete',
          required: true,
          options: [
            option('verkauf', 'Verkauf & Montage', 'Beratung, Gerät und fachgerechter Anschluss', 'kitchen', '120–280 €/Gerät'),
            option('montage', 'Vorhandenes Gerät montieren', 'Anschluss und Inbetriebnahme', 'tools', '100–220 €/Gerät'),
            option('reparatur', 'Gerät reparieren', 'Prüfung, Reparatur und Funktionstest', 'wrench', '140–320 €/Gerät'),
            option('entsorgung', 'Altgerät entsorgen', 'Abtransport und fachgerechte Entsorgung', 'trash', '40–90 €/Gerät')
          ]
        },
        {
          id: 'hausgeraeteCount',
          type: 'number',
          group: 'Umfang',
          kicker: 'Anzahl Geräte',
          title: 'Wie viele <span>Geräte?</span>',
          lead: 'Waschmaschine, Trockner, Spülmaschine, Kühlschrank, Herd oder ein anderes Haushaltsgerät.',
          when: (state) => state.service === 'hausgeraete',
          required: true,
          unit: 'Geräte',
          min: 1,
          max: 12,
          step: 1,
          quickPicks: [1, 2, 3, 4, 6],
          placeholder: 'z. B. 1'
        },
        {
          id: 'beleuchtungScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Beleuchtung',
          title: 'Was ist mit der <span>Beleuchtung?</span>',
          lead: 'Von einzelnen Leuchten bis zur kompletten Lichtplanung inklusive Smart-Home-Anbindung.',
          when: (state) => state.service === 'beleuchtung',
          required: true,
          options: [
            option('neu', 'Neue Lichtplanung', 'Montage und Anschluss neuer Leuchten', 'bulb', '105–210 €/Punkt'),
            option('austausch', 'Leuchten austauschen', 'Alte Leuchten demontieren, neue anschließen', 'refresh', '65–135 €/Punkt'),
            option('smart', 'Smart Lighting', 'Steuerung, Szenen und App-Einrichtung', 'sliders', '170–330 €/Punkt'),
            option('aussen', 'Außenbeleuchtung', 'Garten, Terrasse, Fassade oder Carport', 'sun', '120–260 €/Punkt')
          ]
        },
        {
          id: 'beleuchtungCount',
          type: 'number',
          group: 'Umfang',
          kicker: 'Lichtpunkte',
          title: 'Wie viele <span>Lichtpunkte?</span>',
          lead: 'Zähle Leuchten, Strahler oder Lichtpunkte, die montiert oder angeschlossen werden sollen.',
          when: (state) => state.service === 'beleuchtung',
          required: true,
          unit: 'Lichtpunkte',
          min: 1,
          max: 80,
          step: 1,
          quickPicks: [2, 4, 6, 8, 12, 20],
          placeholder: 'z. B. 6'
        },
        {
          id: 'antenneScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'SAT & Antenne',
          title: 'Was ist mit <span>SAT & TV?</span>',
          lead: 'Wir installieren und prüfen SAT-, Kabel- und Antennenanlagen und richten die Fernseher ein.',
          when: (state) => state.service === 'antenne',
          required: true,
          options: [
            option('sat', 'SAT-Anlage installieren', 'Schüssel, Ausrichtung, Verteiler und Einrichtung', 'spark', '420–860 €'),
            option('kabel', 'Kabel- / Antennenanschluss', 'Prüfung, Verteiler und Anschluss', 'plug', '220–480 €'),
            option('tv', 'TV einrichten', 'Anschluss, Senderliste und Einweisung', 'bulb', '80–160 €/TV'),
            option('stoerung', 'Störung beheben', 'Kein Signal, Bildstörung oder Ausfall', 'search', '120–300 €')
          ]
        },
        {
          id: 'antenneCount',
          type: 'number',
          group: 'Umfang',
          kicker: 'TV-Anschlüsse',
          title: 'Wie viele <span>Anschlüsse?</span>',
          lead: 'Zähle Fernseher, Dose oder Anschlussstellen, die versorgt oder eingerichtet werden sollen.',
          when: (state) => state.service === 'antenne',
          required: true,
          unit: 'Anschlüsse',
          min: 1,
          max: 20,
          step: 1,
          quickPicks: [1, 2, 3, 4, 6],
          placeholder: 'z. B. 2'
        },
        {
          id: 'lueftungScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Lüftung',
          title: 'Welche <span>Lüftung?</span>',
          lead: 'Dezentrale Geräte, eine zentrale Anlage oder die Wartung einer bestehenden Lüftung.',
          when: (state) => state.service === 'lueftung',
          required: true,
          options: [
            option('dezentral', 'Dezentrale Lüftung', 'Einzelgeräte für energieoptimierte Häuser', 'air', '700–1.300 €/Gerät'),
            option('zentral', 'Zentrale Lüftung', 'Planung, Montage und Inbetriebnahme', 'building', '4.500–9.000 €'),
            option('wartung', 'Wartung / Service', 'Filter, Prüfung und Einstellung', 'tools', '150–350 €/Anlage')
          ]
        },
        {
          id: 'lueftungCount',
          type: 'number',
          group: 'Umfang',
          kicker: 'Lüftungsgeräte',
          title: 'Wie viele <span>Geräte?</span>',
          lead: 'Bei einer zentralen Anlage reicht die Zahl 1. Bei dezentraler Lüftung zählst du die einzelnen Geräte.',
          when: (state) => state.service === 'lueftung',
          required: true,
          unit: 'Geräte / Anlagen',
          min: 1,
          max: 20,
          step: 1,
          quickPicks: [1, 2, 3, 4, 6],
          placeholder: 'z. B. 3'
        },
        {
          id: 'alarmScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Alarmanlage',
          title: 'Was ist mit der <span>Alarmanlage?</span>',
          lead: 'Neuinstallation, Erweiterung oder Wartung – abgestimmt auf Gebäude und Nutzung.',
          when: (state) => state.service === 'alarm',
          required: true,
          options: [
            option('neu', 'Neue Alarmanlage', 'Zentrale, Melder und Grundmontage', 'shield', 'ab 990 €'),
            option('erweiterung', 'Anlage erweitern', 'Zusätzliche Melder oder Bereiche', 'plus', 'ab 440 €'),
            option('wartung', 'Wartung / Service', 'Prüfung, Batterien und Funktionstest', 'tools', '120–260 €')
          ]
        },
        {
          id: 'alarmZones',
          type: 'number',
          group: 'Umfang',
          kicker: 'Meldebereiche',
          title: 'Wie viele <span>Meldebereiche?</span>',
          lead: 'Ein Bereich kann zum Beispiel ein Raum, eine Etage oder der Außenbereich sein.',
          when: (state) => state.service === 'alarm',
          required: true,
          unit: 'Bereiche',
          min: 1,
          max: 40,
          step: 1,
          quickPicks: [2, 4, 6, 8, 12],
          placeholder: 'z. B. 4'
        },
        {
          id: 'telefonScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Telefonanlage',
          title: 'Was ist mit der <span>Telefonanlage?</span>',
          lead: 'Planung und Einrichtung moderner Telefonie für Wohnen, Büro und Gewerbe.',
          when: (state) => state.service === 'telefon',
          required: true,
          options: [
            option('neu', 'Neue Telefonanlage', 'Einrichtung und Inbetriebnahme', 'phone', 'ab 720 €'),
            option('erweiterung', 'Anlage erweitern', 'Zusätzliche Nebenstellen und Geräte', 'plus', 'ab 350 €'),
            option('wartung', 'Service / Störung', 'Prüfung, Konfiguration und Fehlersuche', 'tools', '120–280 €')
          ]
        },
        {
          id: 'telefonExtensions',
          type: 'number',
          group: 'Umfang',
          kicker: 'Nebenstellen',
          title: 'Wie viele <span>Nebenstellen?</span>',
          lead: 'Zähle Telefone oder Nebenstellen, die eingerichtet oder erweitert werden sollen.',
          when: (state) => state.service === 'telefon',
          required: true,
          unit: 'Nebenstellen',
          min: 1,
          max: 60,
          step: 1,
          quickPicks: [2, 4, 6, 8, 12, 20],
          placeholder: 'z. B. 4'
        },
        {
          id: 'pruefungScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'Prüfung',
          title: 'Welche <span>Prüfung?</span>',
          lead: 'Gesetzliche Geräteprüfung, VDE-Prüfung der Anlage oder beides – inklusive Dokumentation.',
          when: (state) => state.service === 'pruefung',
          required: true,
          options: [
            option('dguv', 'DGUV V3 Geräteprüfung', 'Elektrische Geräte prüfen und dokumentieren', 'check', 'ab 120 €'),
            option('vde', 'VDE-Anlagenprüfung', 'Elektroanlage messen und prüfen', 'shield', '220–520 €'),
            option('beides', 'Geräte & Anlage', 'Komplettpaket inklusive Protokoll', 'tools', 'ab 300 €')
          ]
        },
        {
          id: 'pruefungCount',
          type: 'number',
          group: 'Umfang',
          kicker: 'Prüfumfang',
          title: 'Wie viele <span>Geräte?</span>',
          lead: 'Die Anzahl der Geräte hilft bei der Kalkulation der DGUV-Prüfung.',
          when: (state) => state.service === 'pruefung' && ['dguv', 'beides'].includes(state.pruefungScope),
          required: true,
          unit: 'Geräte',
          min: 1,
          max: 500,
          step: 1,
          quickPicks: [10, 20, 30, 50, 80, 120],
          placeholder: 'z. B. 25'
        },
        {
          id: 'cadScope',
          type: 'choice',
          group: 'Leistung',
          kicker: 'CAD & Planung',
          title: 'Was brauchst du für die <span>Planung?</span>',
          lead: 'Elektroplanung, Bestandsaufnahme oder eine belastbare Ausschreibung für dein Bauvorhaben.',
          when: (state) => state.service === 'cad',
          required: true,
          options: [
            option('planung', 'Elektroplanung', 'Planung und Dokumentation für Neubau oder Sanierung', 'compass', 'ab 450 €'),
            option('ausschreibung', 'Ausschreibung', 'Leistungsverzeichnis und Vergabeunterlagen', 'file', '650–1.600 €'),
            option('bestand', 'Bestandsaufnahme', 'Aufmaß und CAD-Dokumentation im Bestand', 'search', 'ab 350 €')
          ]
        },
        {
          id: 'cadArea',
          type: 'number',
          group: 'Umfang',
          kicker: 'Planungsfläche',
          title: 'Wie groß ist die <span>Fläche?</span>',
          lead: 'Eine grobe Angabe genügt. Bei reiner Ausschreibung kannst du diesen Schritt überspringen.',
          when: (state) => state.service === 'cad' && ['planung', 'bestand'].includes(state.cadScope),
          unit: 'm²',
          min: 10,
          max: 5000,
          step: 10,
          quickPicks: [80, 120, 180, 250, 400, 800],
          placeholder: 'z. B. 160'
        },
        SERVICE_BUILDING_STEP,
        SERVICE_TIMELINE_STEP,
        SERVICE_PHOTO_STEP,
        {
          id: 'contact',
          type: 'contact',
          group: 'Kontakt',
          kicker: 'Kontaktdaten',
          title: 'Lass uns <span>sprechen.</span>',
          lead: 'Salvatore prüft deine Angaben und meldet sich persönlich mit den nächsten Schritten.',
          required: true
        },
        {
          id: 'review',
          type: 'review',
          kicker: 'Fertig',
          title: 'Deine <span>Leistungsanfrage.</span>',
          lead: 'Prüfe Leistung, Umfang und Preisrahmen. Jeder Punkt lässt sich noch ändern.'
        }
      ],
      pricing: servicePricing,
      priceLine: 'Service & Technik'
    }
  ];

  window.OBERLAND_CONFIG = {
    brand: {
      name: 'Oberland Elektroanlagen',
      owner: 'Salvatore Di Giorgio',
      phone: '0176 22656846',
      phoneHref: '+4917622656846',
      email: 'info@oberland-elektroanlagen.de',
      inquiryEmail: 'Thomas.Trumpp@gmail.com',
      address: 'Eichmühlstraße 4, 83646 Bad Tölz'
    },
    services,
    priceBasis: PRICE_BASIS,
    helpers: { num, round }
  };
})();

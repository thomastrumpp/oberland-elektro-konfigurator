/* ==========================================================================
   Oberland Elektroanlagen – Konfigurator-Daten & Preislogik
   Alle Preise sind bewusst konservative, unverbindliche Orientierungswerte
   inkl. 19 % MwSt. und werden erst nach einer Besichtigung verbindlich.
   ========================================================================== */

(function () {
  'use strict';

  const num = (value) => {
    if (value === null || value === undefined || value === '') return 0;
    const parsed = Number(String(value).replace(',', '.').replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const round = (value, step = 10) => Math.round(value / step) * step;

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
      addLine(lines, 'Notfall-Einsatz', 'Abend, Wochenende oder sofortige Anfahrt', 70, 150);
    }

    if (state.condition === 'aelter') {
      addLine(lines, 'Altbestand / Sicherheitsprüfung', 'Erschwerte Demontage und Prüfung', 55, 145);
    }

    if (Array.isArray(state.rooms) && state.rooms.length > 2) {
      addLine(lines, 'Mehrere Räume', `${state.rooms.length} Bereiche im Einsatz`, 25, 65);
    }

    return {
      lines,
      note: lines.length
        ? 'Anfahrt im Einsatzgebiet inklusive. Material und tatsächlicher Zeitaufwand werden nach Besichtigung konkretisiert.'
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
        apartments * 380,
        apartments * 760
      );
    }

    const featurePrices = {
      netzwerk: ['Netzwerk & Multimedia', 'LAN, WLAN-Verkabelung und zentrale Anschlüsse', 1400, 3200],
      smart: ['Smart-Home-Ausbau', 'Szenen, Aktoren und App-Anbindung', 2200, 5500],
      wallbox: ['Wallbox & Ladeinfrastruktur', '11-kW-Wallbox inkl. Anbindung', 1200, 1900],
      pv: ['PV-Vorbereitung', 'Leerrohre, Zählerplatz und Anbindung', 450, 950],
      alarm: ['Alarmanlage & Sicherheit', 'Zentrale, Melder und Erstinstallation', 900, 1900],
      aussen: ['Außenbereich', 'Garten, Terrasse, Garage oder Carport', 650, 1500]
    };

    (state.features || []).forEach((feature) => {
      const item = featurePrices[feature];
      if (item) addLine(lines, item[0], item[1], item[2], item[3]);
    });

    if (state.meter === 'erneuern') {
      addLine(lines, 'Zählerschrank erneuern', 'Neuer Verteiler inkl. Absicherung und Beschriftung', 950, 2200);
    }

    return {
      lines,
      note: lines.length
        ? 'Richtwert für Standardausführung. Bodenaufbau, Bestand, Brandschutz und individuelle Wünsche werden im Angebot berücksichtigt.'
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
      const baseFactor = roofFactor * orientationFactor * shadingFactor;

      addLine(
        lines,
        `PV-Anlage · ca. ${kwp.toFixed(1).replace('.', ',')} kWp`,
        desiredKwp > 0 ? 'nach deiner Wunschleistung' : 'aus Dachfläche abgeleitet',
        kwp * 1280 * baseFactor,
        kwp * 1780 * baseFactor
      );
    }

    if (state.storage === 'ja' && kwp > 0) {
      const battery = num(state.battery) || Math.max(5, Math.round(kwp * 0.8));
      addLine(
        lines,
        'Batteriespeicher',
        `${battery.toLocaleString('de-DE')} kWh · inkl. Wechselrichter-Anbindung`,
        battery * 550,
        battery * 820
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
      addLine(lines, 'Gerüst', 'Auf- und Abbau für die Dachmontage', 700, 1500);
    }

    if (state.meter === 'erneuern') {
      addLine(lines, 'Zählerschrank erneuern', 'PV-ready inkl. Absicherung', 1100, 2400);
    }

    return {
      lines,
      note: lines.length
        ? 'Orientierung inkl. Standardmontage und Wechselrichter. Netzanschluss, Gerüst und Zählerschrank werden transparent separat ausgewiesen.'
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
      addLine(lines, 'Split-Klimaanlage · 1 Raum', 'Innengerät, Außengerät und Grundinstallation', 2400 * baseFactor, 4200 * baseFactor);
    }

    if (isMulti && units >= 2) {
      addLine(lines, 'Multisplit · Außengerät', 'Grundgerät und Verteilung für mehrere Räume', 3400 * baseFactor, 5200 * baseFactor);
      addLine(
        lines,
        'Innengeräte',
        `${units} Räume · Montage, Leitungen und Inbetriebnahme`,
        units * 1200 * baseFactor,
        units * 2100 * baseFactor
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
        ? 'Geräteleistung und Leitungswege werden vor Ort geprüft. Die Schätzung enthält keine individuellen Wünsche zu Marke oder Design.'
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
      option('steckdose', 'Steckdose / Schalter', 'Keine Funktion, lose oder beschädigt', 'plug', '45–95 €'),
      option('leuchte', 'Licht / Leuchte', 'Defekt, flackert oder montiert nicht', 'bulb', '55–110 €'),
      option('fi', 'FI / Sicherung', 'Schalter fällt raus oder bleibt unten', 'shield', '120–240 €'),
      option('verteiler', 'Sicherungskasten', 'Verteiler defekt, veraltet oder voll', 'tools', '180–420 €'),
      option('fehlersuche', 'Unklarer Fehler', 'Strom weg, Geruch oder wiederholt Ausfälle', 'search', '89–320 €'),
      option('sonstiges', 'Etwas anderes', 'Wir prüfen dein Anliegen individuell', 'spark', '89–199 €')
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
  REPAIR_PROBLEM_STEP.options[4].priceDetail = 'Diagnose & 1–2 Std. Fehlersuche';
  REPAIR_PROBLEM_STEP.options[5].priceDetail = 'Ersteinschätzung & Anfahrt';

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
      Object.assign(option('basis', 'Sicher & solide', 'Normgerechte Grundinstallation mit zeitgemäßer Absicherung', 'shield'), { pricePerSqm: [75, 115], meta: '75–115 €/m²' }),
      Object.assign(option('komfort', 'Komfort & Zukunft', 'Mehr Anschlüsse, Netzwerk und durchdachte Lichtplanung', 'sliders'), { pricePerSqm: [115, 170], meta: '115–170 €/m²' }),
      Object.assign(option('smart', 'Smart & vernetzt', 'Smarte Steuerung, Szenen und vorbereitete Erweiterungen', 'bolt'), { pricePerSqm: [165, 240], meta: '165–240 €/m²' })
    ]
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
      priceFrom: 'ab 45 €',
      priceLabel: 'Typische Reparatur',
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
            option('notfall', 'Sofort / Notfall', 'Stromausfall, Brandgeruch oder akute Gefahr', 'alert', '+ 70–150 €'),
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
            option('aelter', 'Älter als 20 Jahre', 'Altbau oder gewachsene Anlage', 'history', '+ 55–145 €'),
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
      priceFrom: '75–240 €/m²',
      priceLabel: 'Je nach Ausbau',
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
            option('erneuern', 'Muss erneuert werden', 'Veraltet oder zu klein', 'tools', '+ 950–2.200 €'),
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
      priceFrom: '1.280–1.780 €/kWp',
      priceLabel: 'Typische PV-Anlage',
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
            option('stellen', 'Bitte mitplanen', 'Gerüst inkl. Auf- und Abbau', 'tools', '+ 700–1.500 €'),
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
            option('erneuern', 'Nein, erneuern', 'Veraltet oder zu klein', 'tools', '+ 1.100–2.400 €'),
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
      priceFrom: 'ab 2.400 €',
      priceLabel: 'Komplett montiert',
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
    helpers: { num, round }
  };
})();

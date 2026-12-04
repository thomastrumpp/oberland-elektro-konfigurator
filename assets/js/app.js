/* ==========================================================================
   Oberland Elektroanlagen – Konfigurator-Interaktion
   ========================================================================== */

(function () {
  'use strict';

  const config = window.OBERLAND_CONFIG;

  if (!config || !Array.isArray(config.services)) {
    console.error('Oberland Konfigurator: config.js konnte nicht geladen werden.');
    return;
  }

  const ICONS = {
    bolt: '<path d="M13 2 4.5 13H11l-1 9 8.5-11H12l1-9Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.46-1.23a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92Z"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6.5h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
    message: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/><path d="M8 9h8M8 13h5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    upload: '<path d="M12 16V3M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5-5l2 2-2.5 2.5-2-2a4 4 0 0 0 5 5L19 18.5a2.1 2.1 0 1 1-3 3l-9.8-9.8a4 4 0 0 0-5 5l2-2 2.5 2.5-2 2a4 4 0 0 0 5-5"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0V8ZM12 18v4"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M8.5 15.5A7 7 0 1 1 15.5 15.5c-.8.7-1.5 1.4-1.5 2.5h-4c0-1.1-.7-1.8-1.5-2.5Z"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5-5l2 2-2.5 2.5-2-2a4 4 0 0 0 5 5L19 18.5a2.1 2.1 0 1 1-3 3l-9.8-9.8a4 4 0 0 0-5 5l2-2 2.5 2.5-2 2a4 4 0 0 0 5-5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    spark: '<path d="m12 2 1.5 6.5L20 10l-6.5 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
    sofa: '<path d="M5 11V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5ZM6 19v2M18 19v2"/>',
    kitchen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 10h16M8 6h2M8 14h2M8 18h2M16 14v4"/>',
    droplet: '<path d="M12 2.5S5.5 9 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9 12 2.5 12 2.5Z"/>',
    bed: '<path d="M3 18V7M21 18v-6a4 4 0 0 0-4-4H9v7h12M3 14h18M3 18h18M6 11h3"/>',
    box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="m3 8v8l9 5 9-5V8M12 13v8"/>',
    alert: '<path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    building: '<path d="M4 22V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17M16 9h3a2 2 0 0 1 2 2v11M2 22h20M8 7h4M8 11h4M8 15h4M8 19h4"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.7L20 15"/><path d="M20 4v7h-7"/>',
    network: '<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="2" y="17" width="8" height="5" rx="1"/><rect x="14" y="17" width="8" height="5" rx="1"/><path d="M12 7v5M6 17v-3h12v3"/>',
    car: '<path d="m5 11 2-5h10l2 5M3 12h18v5H3v-5Z"/><path d="M7 17v2M17 17v2M7 14h.01M17 14h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    cloud: '<path d="M17.5 19H7a5 5 0 1 1 1.8-9.7A6 6 0 0 1 20 12a3.5 3.5 0 0 1-2.5 7Z"/>',
    'cloud-rain': '<path d="M17.5 15H7a5 5 0 1 1 1.8-9.7A6 6 0 0 1 20 8a3.5 3.5 0 0 1-2.5 7Z"/><path d="m8 18-1 2M12 18l-1 2M16 18l-1 2"/>',
    house: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10Z"/><path d="M9 22V12h6v10"/>',
    home: '<path d="M4 11 12 4l8 7v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z"/><path d="M9 21v-7h6v7"/>',
    apartment: '<path d="M4 22V5l8-3v20M12 8h8v14M2 22h20M7 7h2M7 11h2M7 15h2M7 19h2M16 12h1M16 16h1M16 20h1"/>',
    blocks: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    roof: '<path d="m2 12 10-8 10 8M5 10v11h14V10M9 21v-7h6v7"/>',
    battery: '<rect x="3" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M7 10v4M11 10v4M15 10v4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/>',
    thermometer: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/>',
    snowflake: '<path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11M9 4l3 3 3-3M9 20l3-3 3 3M4.8 10 8 11l1-3.2M16 16l3.2 1-1 3.2M4.8 14 8 13l1 3.2M16 8l3.2-1-1-3.2"/>',
    air: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 16H6L5 6M10 11v6M14 11v6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
  };

  const servicesById = new Map(config.services.map((service) => [service.id, service]));
  const numberFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
  const decimalFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

  let activeService = null;
  let answers = {};
  let currentStepId = null;
  let returnToReview = false;
  let lastFocusedElement = null;
  let uploadObjectUrls = [];

  const dom = {};
  let header;
  let menuToggle;
  let mainNav;

  const escapeHtml = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const escapeAttr = escapeHtml;

  const icon = (name, className) => {
    const path = ICONS[name] || ICONS.bolt;
    return `<svg${className ? ` class="${escapeAttr(className)}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  };

  const hydrateIcons = (root) => {
    (root || document).querySelectorAll('[data-icon]').forEach((element) => {
      const name = element.getAttribute('data-icon');
      if (!name) return;
      element.innerHTML = icon(name);
    });
  };

  const formatEuro = (value) => `${numberFormat.format(Math.max(0, Math.round(value)))} €`;

  const formatRange = (min, max) => {
    const low = Math.max(0, Math.round(min / 10) * 10);
    const high = Math.max(low, Math.round(max / 10) * 10);
    return `${numberFormat.format(low)}–${numberFormat.format(high)} €`;
  };

  const formatNumber = (value) => decimalFormat.format(Number(value) || 0);

  const INQUIRY_EMAIL = (config.brand && config.brand.inquiryEmail) || 'Thomas.Trumpp@gmail.com';
  let lastInquiryText = '';

  function cacheDom() {
    header = document.getElementById('site-header');
    menuToggle = document.getElementById('menu-toggle');
    mainNav = document.getElementById('main-nav');

    dom.overlay = document.getElementById('configurator-panel');
    dom.stage = document.getElementById('config-stage');
    dom.body = document.getElementById('config-body');
    dom.nav = document.getElementById('config-nav');
    dom.back = document.getElementById('config-back');
    dom.next = document.getElementById('config-next');
    dom.stepLabel = document.getElementById('config-step-label');
    dom.progress = document.getElementById('config-progress-fill');
    dom.eyebrow = document.getElementById('config-eyebrow');
    dom.title = document.getElementById('config-title');
    dom.quoteLines = document.getElementById('quote-lines');
    dom.quoteTotal = document.getElementById('quote-total');
    dom.quoteNote = document.getElementById('quote-note');
    dom.quoteTax = document.getElementById('quote-tax');
    dom.success = document.getElementById('config-success');
    dom.successSummary = document.getElementById('success-summary');
    dom.successRestart = document.getElementById('success-restart');
    dom.successEmail = document.getElementById('success-email');
    dom.successGmail = document.getElementById('success-gmail');
    dom.successCopy = document.getElementById('success-copy');
    dom.successStatus = document.getElementById('success-status');
    dom.successHint = document.getElementById('success-hint');
    dom.serviceGrid = document.getElementById('service-grid');
    dom.heroServiceList = document.getElementById('hero-service-list');
  }

  function renderServiceOverview() {
    if (!dom.serviceGrid) return;

    dom.serviceGrid.innerHTML = config.services.map((service) => {
      let visual = '';
      if (service.visual === 'pv') {
        visual = `<div class="service-visual service-visual--pv"><span class="service-visual__no">${escapeHtml(service.number)}</span><span class="service-visual__tag">${escapeHtml(service.eyebrow)}</span><span class="service-visual__sun"></span></div>`;
      } else if (service.visual === 'climate') {
        visual = `<div class="service-visual service-visual--climate"><span class="service-visual__no">${escapeHtml(service.number)}</span><span class="service-visual__tag">${escapeHtml(service.eyebrow)}</span><span class="service-visual__frost">24°</span><span class="service-visual__air"></span></div>`;
      } else {
        visual = `<div class="service-visual"><img src="${escapeAttr(service.image)}" alt="${escapeAttr(service.imageAlt)}" loading="lazy"><span class="service-visual__no">${escapeHtml(service.number)}</span><span class="service-visual__tag">${escapeHtml(service.eyebrow)}</span></div>`;
      }

      return `
        <article class="service-card${service.wide ? ' service-card--wide' : ''}" data-service-card="${escapeAttr(service.id)}">
          ${visual}
          <div class="service-body">
            <div class="service-body__top">
              <span class="service-icon">${icon(service.icon)}</span>
              <span class="service-price">${escapeHtml(service.priceLabel)}<strong>${escapeHtml(service.priceFrom)}</strong></span>
            </div>
            <h3>${escapeHtml(service.cardTitle)}</h3>
            <p>${escapeHtml(service.description)}</p>
            <div class="service-tags">${service.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
            <div class="service-cta">
              <span class="service-cta__line"></span>
              <button type="button" data-open-service="${escapeAttr(service.id)}">${escapeHtml(service.cta)} ${icon('arrow')}</button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function renderHeroServiceList() {
    if (!dom.heroServiceList) return;
    dom.heroServiceList.innerHTML = config.services.map((service) => `
      <button class="hero-panel__item" type="button" data-open-service="${escapeAttr(service.id)}">
        <span><b>${escapeHtml(service.number)}</b><strong>${escapeHtml(service.menuLabel)}</strong></span>
        ${icon('arrow')}
      </button>`).join('');
  }

  function getVisibleSteps() {
    if (!activeService) return [];
    return activeService.steps.filter((step) => typeof step.when !== 'function' || step.when(answers));
  }

  function getCurrentStep() {
    const steps = getVisibleSteps();
    return steps.find((step) => step.id === currentStepId) || steps[0] || null;
  }

  function getStepById(stepId) {
    return activeService ? activeService.steps.find((step) => step.id === stepId) || null : null;
  }

  function clearUploadUrls() {
    uploadObjectUrls.forEach((url) => {
      try { URL.revokeObjectURL(url); } catch (_) { /* noop */ }
    });
    uploadObjectUrls = [];
  }

  function resetState() {
    clearUploadUrls();
    activeService = null;
    answers = {};
    currentStepId = null;
    returnToReview = false;
  }

  function openShell() {
    if (!dom.overlay) return;
    if (!dom.overlay.classList.contains('is-open')) {
      lastFocusedElement = document.activeElement;
    }
    dom.overlay.classList.add('is-open');
    dom.overlay.classList.remove('is-success');
    dom.overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('config-open');
    dom.body.hidden = false;
    dom.success.hidden = true;
  }

  function closeShell() {
    if (!dom.overlay) return;
    dom.overlay.classList.remove('is-open');
    dom.overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('config-open');
    resetState();
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
    lastFocusedElement = null;
  }

  function closeMobileMenu() {
    if (!mainNav || !menuToggle) return;
    const wasOpen = mainNav.classList.contains('is-open');
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Menü öffnen');
    if (wasOpen) menuToggle.focus({ preventScroll: true });
  }

  function initializeAnswersForStep(step) {
    if (!step) return;
    if (step.type === 'contact' && !answers[step.id]) {
      answers[step.id] = { name: '', phone: '', email: '', zip: '', consent: false };
    }
    if (step.type === 'upload' && !answers[step.id]) {
      answers[step.id] = { files: [], note: '' };
    }
    if (step.type === 'measure' && !answers[step.id]) {
      answers[step.id] = {};
    }
    if (step.type === 'multi' && !Array.isArray(answers[step.id])) {
      answers[step.id] = [];
    }
  }

  function openPicker() {
    openShell();
    clearUploadUrls();
    activeService = null;
    answers = {};
    currentStepId = null;
    returnToReview = false;
    dom.eyebrow.textContent = 'Oberland Konfigurator';
    dom.title.textContent = 'Projekt konfigurieren';
    dom.stepLabel.textContent = 'Einstieg wählen';
    dom.progress.style.width = '0%';
    dom.nav.hidden = true;
    dom.body.hidden = false;
    dom.success.hidden = true;
    renderPicker();
    updateQuote();
    closeMobileMenu();
    focusStageHeading();
  }

  function renderPicker() {
    dom.stage.innerHTML = `
      <p class="step-kicker">${config.services.length} Einstiegskonfiguratoren</p>
      <h2 class="step-title" tabindex="-1">Wo drückt <span>der Schuh?</span></h2>
      <p class="step-lead">Wähle dein Thema. Jeder Konfigurator stellt nur die Fragen, die wirklich relevant sind – und zeigt dir live einen realistischen Preisrahmen.</p>
      <div class="picker-grid">
        ${config.services.map((service) => `
          <button class="picker-card" type="button" data-open-service="${escapeAttr(service.id)}">
            <span class="picker-card__no">${escapeHtml(service.number)}</span>
            <span class="picker-card__icon">${icon(service.icon)}</span>
            <span class="picker-card__text"><strong>${escapeHtml(service.cardTitle)}</strong><small>${escapeHtml(service.priceFrom)}</small></span>
            <span class="picker-card__arrow">${icon('arrow')}</span>
          </button>`).join('')}
      </div>
      <div class="step-hint">${icon('shield')}<span><strong>Kein Verkaufsdruck:</strong> Die Schätzung ist eine Orientierung. Verbindlich wird es erst nach einem persönlichen Austausch.</span></div>`;
  }

  function openService(serviceId, presetServiceId) {
    const service = servicesById.get(serviceId);
    if (!service) return;

    openShell();
    clearUploadUrls();
    activeService = service;
    answers = {};
    if (presetServiceId) answers.service = presetServiceId;
    returnToReview = false;
    const firstStep = service.steps[0];
    const presetStep = presetServiceId && firstStep && firstStep.id === 'service'
      ? getVisibleSteps().find((step) => step.id !== 'service')
      : null;
    currentStepId = firstStep ? firstStep.id : null;
    if (presetStep) currentStepId = presetStep.id;
    dom.body.hidden = false;
    dom.success.hidden = true;
    dom.eyebrow.textContent = `${service.number} · ${service.cardTitle}`;
    dom.title.textContent = service.menuLabel;
    dom.nav.hidden = false;
    renderCurrentStep();
    closeMobileMenu();
  }

  function renderCurrentStep() {
    if (!activeService) {
      openPicker();
      return;
    }

    const steps = getVisibleSteps();
    const step = getCurrentStep();
    if (!step) {
      openPicker();
      return;
    }

    currentStepId = step.id;
    initializeAnswersForStep(step);

    const stepIndex = Math.max(0, steps.findIndex((item) => item.id === step.id));
    dom.stepLabel.textContent = `Schritt ${stepIndex + 1} von ${steps.length}`;
    dom.progress.style.width = `${((stepIndex + 1) / Math.max(1, steps.length)) * 100}%`;
    dom.eyebrow.textContent = `${activeService.number} · ${activeService.cardTitle}`;
    dom.title.textContent = activeService.menuLabel;
    dom.nav.hidden = false;
    dom.back.hidden = stepIndex === 0 && !returnToReview;
    dom.next.innerHTML = step.type === 'review'
      ? `Anfrage zusammenstellen ${icon('check')}`
      : returnToReview
        ? `Zur Übersicht ${icon('check')}`
        : `Weiter ${icon('arrow')}`;

    if (step.type === 'review') {
      dom.stage.innerHTML = renderReview();
    } else {
      dom.stage.innerHTML = `
        <p class="step-kicker">${escapeHtml(step.kicker || '')}</p>
        <h2 class="step-title" tabindex="-1">${step.title}</h2>
        <p class="step-lead">${escapeHtml(step.lead || '')}</p>
        <div class="step-body">${renderStepBody(step)}</div>
        <div class="step-error" id="step-error" role="alert"></div>`;
    }

    updateQuote();
    focusStageHeading();
  }

  function renderStepBody(step) {
    switch (step.type) {
      case 'choice':
        return renderChoice(step);
      case 'multi':
        return renderMulti(step);
      case 'number':
        return renderNumber(step);
      case 'measure':
        return renderMeasure(step);
      case 'upload':
        return renderUpload(step);
      case 'contact':
        return renderContact(step);
      default:
        return '';
    }
  }

  function renderChoice(step) {
    const selected = answers[step.id];
    const layoutClass = step.options.length === 3
      ? ' choice-grid--three'
      : step.options.length >= 6
        ? ' choice-grid--many'
        : '';
    return `<div class="choice-grid${layoutClass}">${step.options.map((item) => {
      const isSelected = selected === item.value;
      return `
        <button class="choice-card${isSelected ? ' is-selected' : ''}${item.meta ? ' has-meta' : ''}" type="button"
          data-choice="${escapeAttr(step.id)}" data-value="${escapeAttr(item.value)}" aria-pressed="${isSelected}">
          <span class="choice-card__icon">${icon(item.icon)}</span>
          <span class="choice-card__copy"><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small></span>
          <span class="choice-card__check">${icon('check')}</span>
          ${item.meta ? `<span class="choice-card__meta">${escapeHtml(item.meta)}</span>` : ''}
        </button>`;
    }).join('')}</div>`;
  }

  function renderMulti(step) {
    const selected = Array.isArray(answers[step.id]) ? answers[step.id] : [];
    return `
      <div class="multi-head"><span>${step.min ? 'Mindestens eine Auswahl' : 'Mehrfachauswahl möglich'}</span><button type="button" data-clear-multi="${escapeAttr(step.id)}">Alle abwählen</button></div>
      <div class="choice-grid">${step.options.map((item) => {
        const isSelected = selected.includes(item.value);
        return `
          <button class="choice-card${isSelected ? ' is-selected' : ''}${item.meta ? ' has-meta' : ''}" type="button"
            data-multi="${escapeAttr(step.id)}" data-value="${escapeAttr(item.value)}" aria-pressed="${isSelected}">
            <span class="choice-card__icon">${icon(item.icon)}</span>
            <span class="choice-card__copy"><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small></span>
            <span class="choice-card__check">${icon('check')}</span>
            ${item.meta ? `<span class="choice-card__meta">${escapeHtml(item.meta)}</span>` : ''}
          </button>`;
      }).join('')}</div>`;
  }

  function renderNumber(step) {
    const value = answers[step.id] == null ? '' : answers[step.id];
    return `
      <div class="number-wrap">
        <div class="number-display">
          <input type="number" inputmode="decimal" data-number-input="${escapeAttr(step.id)}" value="${escapeAttr(value)}"
            min="${escapeAttr(step.min || 0)}" max="${escapeAttr(step.max || 9999)}" step="${escapeAttr(step.step || 1)}"
            placeholder="${escapeAttr(step.placeholder || '0')}" aria-label="${escapeAttr(step.kicker || 'Wert')}">
          <span class="number-display__suffix">${escapeHtml(step.unit || '')}</span>
        </div>
        ${step.quickPicks ? `<div class="quick-picks">${step.quickPicks.map((pick) => `
          <button class="quick-pick${String(value) === String(pick) ? ' is-active' : ''}" type="button" data-number-set="${escapeAttr(step.id)}" data-number-value="${escapeAttr(pick)}">${escapeHtml(formatNumber(pick))}</button>`).join('')}</div>` : ''}
      </div>`;
  }

  function renderMeasure(step) {
    const values = answers[step.id] || {};
    return `
      <div class="measure-grid">
        ${step.fields.map((field) => `
          <div class="measure-card">
            <label for="measure-${escapeAttr(step.id)}-${escapeAttr(field.key)}">${escapeHtml(field.label)}</label>
            <div class="measure-card__display">
              <input id="measure-${escapeAttr(step.id)}-${escapeAttr(field.key)}" type="number" inputmode="decimal"
                data-measure-field="${escapeAttr(step.id)}" data-measure-key="${escapeAttr(field.key)}"
                value="${escapeAttr(values[field.key] == null ? '' : values[field.key])}"
                min="${escapeAttr(field.min || 0)}" max="${escapeAttr(field.max || 9999)}" step="${escapeAttr(field.step || 1)}"
                placeholder="${escapeAttr(field.placeholder || '')}">
              <span>${escapeHtml(field.unit || '')}</span>
            </div>
            ${field.quickPicks ? `<div class="quick-picks">${field.quickPicks.map((pick) => `
              <button class="quick-pick${String(values[field.key]) === String(pick) ? ' is-active' : ''}" type="button"
                data-measure-set="${escapeAttr(step.id)}" data-measure-key="${escapeAttr(field.key)}" data-measure-value="${escapeAttr(pick)}">${escapeHtml(formatNumber(pick))}</button>`).join('')}</div>` : ''}
          </div>`).join('')}
      </div>
      ${step.id === 'roofMeasure' ? `<div class="measure-estimate" id="measure-estimate">${renderPvEstimate()}</div>` : ''}
      ${step.hint ? `<div class="step-hint">${icon('info')}<span>${step.hint}</span></div>` : ''}`;
  }

  function renderPvEstimate() {
    const measure = answers.roofMeasure || {};
    const area = config.helpers.num(measure.roofArea);
    const kwp = config.helpers.num(measure.desiredKwp) || (area > 0 ? area / 6 : 0);
    if (kwp <= 0) return '<span>Noch keine Dimension – Dachfläche oder Wunschleistung eintragen.</span>';
    return `<span class="measure-estimate__key">Deine Anlage</span><strong>ca. ${formatNumber(kwp)} kWp</strong><span>${area > 0 ? `aus ${formatNumber(area)} m² Dachfläche` : 'nach deiner Wunschleistung'}</span>`;
  }

  function renderUpload(step) {
    const upload = answers[step.id] || { files: [], note: '' };
    return `
      <div class="upload-zone" data-upload-zone>
        <input type="file" data-upload-input="${escapeAttr(step.id)}" accept="${escapeAttr(step.accept || 'image/*,.pdf')}" multiple aria-label="Dateien auswählen">
        <span class="upload-zone__icon">${icon('upload')}</span>
        <strong>Fotos hier ablegen oder auswählen</strong>
        <p>JPG, PNG, HEIC oder PDF · max. ${escapeHtml(step.maxFiles || 6)} Dateien</p>
      </div>
      <div class="file-list" data-file-list="${escapeAttr(step.id)}">${renderFileChips(step)}</div>
      ${step.noteLabel ? `<div class="field"><label for="upload-note-${escapeAttr(step.id)}">${escapeHtml(step.noteLabel)}</label><textarea class="textarea" id="upload-note-${escapeAttr(step.id)}" data-upload-note="${escapeAttr(step.id)}" placeholder="${escapeAttr(step.notePlaceholder || '')}">${escapeHtml(upload.note || '')}</textarea></div>` : ''}`;
  }

  function renderFileChips(step) {
    const upload = answers[step.id] || { files: [] };
    if (!upload.files || !upload.files.length) return '';
    return upload.files.map((file, index) => `
      <span class="file-chip${file.url ? ' file-chip--media' : ''}">${file.url ? `<img class="file-chip__thumb" src="${escapeAttr(file.url)}" alt="">` : icon('file')}<span>${escapeHtml(file.name)}</span><button type="button" data-remove-file="${escapeAttr(step.id)}" data-file-index="${index}" aria-label="${escapeAttr(file.name)} entfernen">${icon('close')}</button></span>`).join('');
  }

  function renderContact(step) {
    const contact = answers[step.id] || {};
    return `
      <div class="field-grid">
        <div class="field field--full"><label for="contact-name">Name <span>*</span></label><input class="input" id="contact-name" autocomplete="name" data-contact-field="name" value="${escapeAttr(contact.name || '')}" placeholder="Vor- und Nachname"></div>
        <div class="field"><label for="contact-phone">Telefon <span>*</span></label><input class="input" id="contact-phone" type="tel" inputmode="tel" autocomplete="tel" data-contact-field="phone" value="${escapeAttr(contact.phone || '')}" placeholder="08041 …"></div>
        <div class="field"><label for="contact-email">E-Mail <span>*</span></label><input class="input" id="contact-email" type="email" inputmode="email" autocomplete="email" data-contact-field="email" value="${escapeAttr(contact.email || '')}" placeholder="du@beispiel.de"></div>
        <div class="field"><label for="contact-zip">PLZ / Ort</label><input class="input" id="contact-zip" autocomplete="postal-code" data-contact-field="zip" value="${escapeAttr(contact.zip || '')}" placeholder="83646 Bad Tölz"></div>
        <div class="field field--full checkbox-row"><input type="checkbox" id="contact-consent" data-contact-consent ${contact.consent ? 'checked' : ''}><label for="contact-consent">Ich bin mit der Kontaktaufnahme zu meiner Anfrage einverstanden. Meine Angaben werden zur Bearbeitung als E-Mail an Oberland Elektroanlagen vorbereitet.</label></div>
      </div>`;
  }

  function answerRows(step) {
    const value = answers[step.id];
    const rows = [];

    if (step.type === 'choice') {
      const selected = step.options.find((item) => item.value === value);
      if (selected) rows.push({ label: step.kicker, value: selected.label });
    }

    if (step.type === 'multi') {
      if (Array.isArray(value) && value.length) {
        rows.push({ label: step.kicker, value: value.map((entry) => {
          const item = step.options.find((option) => option.value === entry);
          return item ? item.label : entry;
        }).join(', ') });
      }
    }

    if (step.type === 'number') {
      if (value !== '' && value !== null && value !== undefined) {
        rows.push({ label: step.kicker, value: `${formatNumber(value)} ${step.unit || ''}`.trim() });
      }
    }

    if (step.type === 'measure') {
      step.fields.forEach((field) => {
        const fieldValue = value && value[field.key];
        if (fieldValue !== '' && fieldValue !== null && fieldValue !== undefined) {
          rows.push({ label: field.label, value: `${formatNumber(fieldValue)} ${field.unit || ''}`.trim() });
        }
      });
    }

    if (step.type === 'upload') {
      const files = value && Array.isArray(value.files) ? value.files : [];
      if (files.length) rows.push({ label: 'Dateien', value: `${files.length} · ${files.map((file) => file.name).join(', ')}` });
      if (value && value.note) rows.push({ label: 'Notiz', value: value.note });
    }

    if (step.type === 'contact') {
      if (value) {
        if (value.name) rows.push({ label: 'Name', value: value.name });
        if (value.phone) rows.push({ label: 'Telefon', value: value.phone });
        if (value.email) rows.push({ label: 'E-Mail', value: value.email });
        if (value.zip) rows.push({ label: 'PLZ / Ort', value: value.zip });
      }
    }

    return rows;
  }

  function renderReview() {
    const groups = new Map();
    const steps = getVisibleSteps().filter((step) => step.type !== 'review');

    steps.forEach((step) => {
      const rows = answerRows(step);
      if (!rows.length) return;
      const groupName = step.group || 'Projekt';
      if (!groups.has(groupName)) groups.set(groupName, []);
      groups.get(groupName).push({ step, rows });
    });

    const blocks = Array.from(groups.entries()).map(([groupName, entries]) => `
      <section class="review-block">
        <div class="review-block__head"><h3>${escapeHtml(groupName)}</h3><button type="button" data-edit-step="${escapeAttr(entries[0].step.id)}">Ändern</button></div>
        <dl class="review-rows">
          ${entries.flatMap((entry) => entry.rows.map((row) => `<div class="review-row"><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}<button type="button" class="review-row__edit" data-edit-step="${escapeAttr(entry.step.id)}" aria-label="${escapeAttr(row.label)} ändern">ändern</button></dd></div>`)).join('')}
        </dl>
      </section>`).join('');

    const quote = calculateQuote();
    const vatNote = (activeService && activeService.vatNote) || 'Unverbindlich · inkl. MwSt.; PV 0 % bei Wohngebäuden, Gewerbe 19 %';
    return `
      <p class="step-kicker">Fertig</p>
      <h2 class="step-title" tabindex="-1">${getCurrentStep().title}</h2>
      <p class="step-lead">${escapeHtml(getCurrentStep().lead || '')}</p>
      <div class="step-body">
        ${blocks || '<div class="review-empty">Noch keine Angaben vorhanden.</div>'}
        <div class="review-price"><span>${escapeHtml(vatNote)} · ${escapeHtml(activeService && activeService.benchmark ? activeService.benchmark : 'Regionale Preisbasis')}</span><strong>${quote.lines.length ? formatRange(quote.min, quote.max) : '—'}</strong></div>
        <p class="review-disclaimer">${icon('info')}<span>Beim Abschluss werden deine Angaben zusammengefasst und als E-Mail an Thomas.Trumpp@gmail.com vorbereitet. Fotos bitte im E-Mail-Programm manuell anhängen.</span></p>
      </div>
      <div class="step-error" id="step-error" role="alert"></div>`;
  }

  function calculateQuote() {
    if (!activeService) return { lines: [], min: 0, max: 0, note: 'Wähle einen Konfigurator, um deine Schätzung zu starten.' };
    const result = activeService.pricing(answers);
    const lines = Array.isArray(result.lines) ? result.lines : [];
    return {
      lines,
      min: lines.reduce((sum, line) => sum + line.min, 0),
      max: lines.reduce((sum, line) => sum + line.max, 0),
      note: result.note || ''
    };
  }

  function updateQuote() {
    if (!dom.quoteLines) return;
    const quote = calculateQuote();

    dom.quoteLines.innerHTML = quote.lines.length
      ? quote.lines.map((line) => `
          <div class="quote-line">
            <span class="quote-line__label">${escapeHtml(line.label)}<small>${escapeHtml(line.detail || '')}</small></span>
            <span class="quote-line__value">${formatRange(line.min, line.max)}</span>
          </div>`).join('')
      : '';

    dom.quoteTotal.textContent = quote.lines.length ? formatRange(quote.min, quote.max) : 'Noch offen';
    dom.quoteTotal.classList.toggle('is-empty', !quote.lines.length);
    dom.quoteNote.textContent = quote.note;
    if (dom.quoteTax) {
      dom.quoteTax.textContent = (activeService && activeService.vatNote) || 'Unverbindlich · inkl. MwSt.; PV 0 % bei Wohngebäuden, Gewerbe 19 %';
    }
  }

  function focusStageHeading() {
    if (!dom.stage) return;
    requestAnimationFrame(() => {
      const heading = dom.stage.querySelector('.step-title');
      if (heading) heading.focus({ preventScroll: true });
      const configMain = dom.stage.closest('.config-main');
      if (configMain) configMain.scrollTop = 0;
    });
  }

  function showStepError(message) {
    const error = document.getElementById('step-error');
    if (!error) return;
    error.textContent = message;
    error.classList.add('is-visible');
    error.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearStepError() {
    const error = document.getElementById('step-error');
    if (!error) return;
    error.textContent = '';
    error.classList.remove('is-visible');
  }

  function validateCurrentStep() {
    const step = getCurrentStep();
    if (!step) return 'Der Konfigurator konnte nicht geladen werden.';

    if (step.type === 'contact' || step.type === 'review') {
      const contact = answers.contact || {};
      if (!String(contact.name || '').trim()) return 'Bitte gib deinen Namen an.';
      if (!String(contact.phone || '').trim()) return 'Bitte gib eine Telefonnummer an.';
      if (!String(contact.email || '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(contact.email))) return 'Bitte gib eine gültige E-Mail-Adresse an.';
      if (!contact.consent) return 'Bitte bestätige, dass wir dich zu deiner Anfrage kontaktieren dürfen.';
      return null;
    }

    if (step.type === 'choice' && step.required && !answers[step.id]) {
      return 'Bitte triff eine Auswahl, bevor du weitergehst.';
    }

    if (step.type === 'multi' && step.min && (!Array.isArray(answers[step.id]) || answers[step.id].length < step.min)) {
      return 'Bitte wähle mindestens eine passende Option.';
    }

    if (step.type === 'number' && step.required) {
      const value = config.helpers.num(answers[step.id]);
      if (!value || value < (step.min || 0)) return `Bitte gib einen Wert ab ${step.min || 1} ${step.unit || ''} an.`;
      if (step.max && value > step.max) return `Bitte gib einen Wert bis ${step.max} ${step.unit || ''} an.`;
    }

    if (step.type === 'measure' && step.required) {
      const value = answers[step.id] || {};
      const hasValue = step.fields.some((field) => config.helpers.num(value[field.key]) > 0);
      if (!hasValue) return 'Bitte trage mindestens einen Wert ein, damit wir die Anlage einschätzen können.';
    }

    return null;
  }

  function goNext() {
    if (!activeService) return;
    const step = getCurrentStep();
    if (!step) return;
    const error = validateCurrentStep();
    if (error) {
      showStepError(error);
      return;
    }
    clearStepError();

    if (returnToReview && step.type !== 'review') {
      returnToReview = false;
      currentStepId = 'review';
      renderCurrentStep();
      return;
    }

    if (step.type === 'review') {
      submitInquiry();
      return;
    }

    const steps = getVisibleSteps();
    const index = steps.findIndex((item) => item.id === step.id);
    const nextStep = steps[index + 1];
    if (nextStep) {
      currentStepId = nextStep.id;
      renderCurrentStep();
    }
  }

  function goBack() {
    if (!activeService) return;
    if (returnToReview) {
      returnToReview = false;
      currentStepId = 'review';
      renderCurrentStep();
      return;
    }
    const steps = getVisibleSteps();
    const step = getCurrentStep();
    const index = steps.findIndex((item) => item.id === (step && step.id));
    const previousStep = steps[index - 1];
    if (previousStep) {
      currentStepId = previousStep.id;
      renderCurrentStep();
    }
  }

  function getFileListFromInput(input) {
    if (!input || !input.files) return [];
    return Array.from(input.files);
  }

  function addFiles(step, files) {
    if (!step || !files.length) return;
    const upload = answers[step.id] || { files: [], note: '' };
    upload.files = Array.isArray(upload.files) ? upload.files : [];
    const max = step.maxFiles || 6;
    const available = Math.max(0, max - upload.files.length);
    const accepted = files.slice(0, available);

    accepted.forEach((file) => {
      let url = '';
      if (file.type && file.type.startsWith('image/')) {
        url = URL.createObjectURL(file);
        uploadObjectUrls.push(url);
      }
      upload.files.push({ name: file.name, size: file.size, type: file.type, url, original: file });
    });

    answers[step.id] = upload;
    refreshFileList(step);
    if (files.length > available) showStepError(`Maximal ${max} Dateien möglich.`);
    else clearStepError();
  }

  function refreshFileList(step) {
    const list = dom.stage.querySelector(`[data-file-list="${step.id}"]`);
    if (list) list.innerHTML = renderFileChips(step);
  }

  function removeFile(stepId, index) {
    const upload = answers[stepId];
    if (!upload || !Array.isArray(upload.files)) return;
    const [removed] = upload.files.splice(index, 1);
    if (removed && removed.url) {
      try { URL.revokeObjectURL(removed.url); } catch (_) { /* noop */ }
      uploadObjectUrls = uploadObjectUrls.filter((url) => url !== removed.url);
    }
    const step = activeService.steps.find((item) => item.id === stepId);
    if (step) refreshFileList(step);
  }

  function updateMeasureEstimate() {
    const estimate = document.getElementById('measure-estimate');
    if (estimate) estimate.innerHTML = renderPvEstimate();
  }

  function handleStageClick(event) {
    const target = event.target;
    if (!target || !(target instanceof Element)) return;

    const choice = target.closest('[data-choice]');
    if (choice) {
      const stepId = choice.getAttribute('data-choice');
      const value = choice.getAttribute('data-value');
      answers[stepId] = value;
      dom.stage.querySelectorAll(`[data-choice="${stepId}"]`).forEach((button) => {
        const selected = button.getAttribute('data-value') === value;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      clearStepError();
      updateQuote();
      return;
    }

    const multi = target.closest('[data-multi]');
    if (multi) {
      const stepId = multi.getAttribute('data-multi');
      const value = multi.getAttribute('data-value');
      const values = Array.isArray(answers[stepId]) ? answers[stepId] : [];
      const index = values.indexOf(value);
      if (index >= 0) values.splice(index, 1);
      else values.push(value);
      answers[stepId] = values;
      dom.stage.querySelectorAll(`[data-multi="${stepId}"]`).forEach((button) => {
        const selected = values.includes(button.getAttribute('data-value'));
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      clearStepError();
      updateQuote();
      return;
    }

    const clearMulti = target.closest('[data-clear-multi]');
    if (clearMulti) {
      const stepId = clearMulti.getAttribute('data-clear-multi');
      answers[stepId] = [];
      dom.stage.querySelectorAll(`[data-multi="${stepId}"]`).forEach((button) => {
        button.classList.remove('is-selected');
        button.setAttribute('aria-pressed', 'false');
      });
      updateQuote();
      return;
    }

    const numberSet = target.closest('[data-number-set]');
    if (numberSet) {
      const stepId = numberSet.getAttribute('data-number-set');
      const value = numberSet.getAttribute('data-number-value');
      answers[stepId] = value;
      const input = dom.stage.querySelector(`[data-number-input="${stepId}"]`);
      if (input) input.value = value;
      dom.stage.querySelectorAll(`[data-number-set="${stepId}"]`).forEach((button) => {
        button.classList.toggle('is-active', button.getAttribute('data-number-value') === value);
      });
      clearStepError();
      updateQuote();
      return;
    }

    const measureSet = target.closest('[data-measure-set]');
    if (measureSet) {
      const stepId = measureSet.getAttribute('data-measure-set');
      const key = measureSet.getAttribute('data-measure-key');
      const value = measureSet.getAttribute('data-measure-value');
      answers[stepId] = answers[stepId] || {};
      answers[stepId][key] = value;
      const input = dom.stage.querySelector(`[data-measure-field="${stepId}"][data-measure-key="${key}"]`);
      if (input) input.value = value;
      dom.stage.querySelectorAll(`[data-measure-set="${stepId}"][data-measure-key="${key}"]`).forEach((button) => {
        button.classList.toggle('is-active', button.getAttribute('data-measure-value') === value);
      });
      clearStepError();
      updateMeasureEstimate();
      updateQuote();
      return;
    }

    const remove = target.closest('[data-remove-file]');
    if (remove) {
      removeFile(remove.getAttribute('data-remove-file'), Number(remove.getAttribute('data-file-index')));
      return;
    }

    const edit = target.closest('[data-edit-step]');
    if (edit) {
      const stepId = edit.getAttribute('data-edit-step');
      if (stepId) {
        currentStepId = stepId;
        returnToReview = true;
        renderCurrentStep();
      }
    }
  }

  function handleStageInput(event) {
    const target = event.target;
    if (!target || !(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;

    if (target.matches('[data-number-input]')) {
      const stepId = target.getAttribute('data-number-input');
      answers[stepId] = target.value;
      dom.stage.querySelectorAll(`[data-number-set="${stepId}"]`).forEach((button) => {
        button.classList.toggle('is-active', button.getAttribute('data-number-value') === target.value);
      });
      clearStepError();
      updateQuote();
      return;
    }

    if (target.matches('[data-measure-field]')) {
      const stepId = target.getAttribute('data-measure-field');
      const key = target.getAttribute('data-measure-key');
      answers[stepId] = answers[stepId] || {};
      answers[stepId][key] = target.value;
      dom.stage.querySelectorAll(`[data-measure-set="${stepId}"][data-measure-key="${key}"]`).forEach((button) => {
        button.classList.toggle('is-active', button.getAttribute('data-measure-value') === target.value);
      });
      clearStepError();
      updateMeasureEstimate();
      updateQuote();
      return;
    }

    if (target.matches('[data-contact-field]')) {
      answers.contact = answers.contact || {};
      answers.contact[target.getAttribute('data-contact-field')] = target.value;
      clearStepError();
      return;
    }

    if (target.matches('[data-upload-note]')) {
      const stepId = target.getAttribute('data-upload-note');
      answers[stepId] = answers[stepId] || { files: [], note: '' };
      answers[stepId].note = target.value;
    }
  }

  function handleStageChange(event) {
    const target = event.target;
    if (!target || !(target instanceof HTMLInputElement)) return;

    if (target.matches('[data-upload-input]')) {
      const stepId = target.getAttribute('data-upload-input');
      const step = getStepById(stepId);
      addFiles(step, getFileListFromInput(target));
      target.value = '';
      return;
    }

    if (target.matches('[data-contact-consent]')) {
      answers.contact = answers.contact || {};
      answers.contact.consent = target.checked;
      clearStepError();
    }
  }

  function handleDrag(event) {
    const zone = event.target instanceof Element ? event.target.closest('[data-upload-zone]') : null;
    if (!zone) return;
    event.preventDefault();
    if (event.type === 'dragover') zone.classList.add('is-drag');
    if (event.type === 'dragleave') zone.classList.remove('is-drag');
    if (event.type === 'drop') {
      zone.classList.remove('is-drag');
      const input = zone.querySelector('[data-upload-input]');
      const step = input ? getStepById(input.getAttribute('data-upload-input')) : null;
      if (step && event.dataTransfer && event.dataTransfer.files) addFiles(step, Array.from(event.dataTransfer.files));
    }
  }

  function buildInquiryText(service, contact, quote, reference) {
    const lines = [];
    lines.push(`Projekt: ${service.cardTitle}`);
    lines.push(`Referenz: ${reference}`);
    lines.push(`Preisrahmen: ${quote.lines.length ? formatRange(quote.min, quote.max) : 'noch offen'}`);
    if (service.vatNote) lines.push(`Steuerhinweis: ${service.vatNote.replace(/^Unverbindlich · /, '')}`);
    if (service.benchmark) lines.push(`Preisbasis: ${service.benchmark}`);
    lines.push('');
    const groups = new Map();
    service.steps.filter((step) => step.type !== 'contact' && (!step.when || step.when(answers))).forEach((step) => {
      const rows = answerRows(step);
      if (!rows.length) return;
      const group = step.group || 'Projekt';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(...rows);
    });
    groups.forEach((rows, group) => {
      lines.push(group.toUpperCase());
      rows.forEach((row) => lines.push(`- ${row.label}: ${row.value}`));
      lines.push('');
    });
    lines.push('KONTAKT');
    lines.push(`- Name: ${contact.name || ''}`);
    lines.push(`- Telefon: ${contact.phone || ''}`);
    lines.push(`- E-Mail: ${contact.email || ''}`);
    if (contact.zip) lines.push(`- PLZ / Ort: ${contact.zip}`);
    lines.push('');
    lines.push('Hinweis: Diese Anfrage wurde über den Oberland-Konfigurator zusammengestellt. Bitte Angaben vor dem Versand prüfen und Fotos bei Bedarf manuell anhängen.');
    return lines.join('\n');
  }

  function sanitizeAnswersForStorage() {
    const clean = {};
    Object.entries(answers).forEach(([key, value]) => {
      if (key === 'contact') {
        clean[key] = { ...value };
      } else if (value && typeof value === 'object' && Array.isArray(value.files)) {
        clean[key] = {
          note: value.note || '',
          files: value.files.map((file) => ({ name: file.name, size: file.size, type: file.type }))
        };
      } else {
        clean[key] = value;
      }
    });
    return clean;
  }

  function buildGmailComposeUrl(subject, text) {
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(INQUIRY_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }

  function showSuccessState({ reference, quote, contact, inquiryText, subject, stored, channel }) {
    const summaryRows = [
      ['Thema', activeService.cardTitle],
      ['Preisrahmen', quote.lines.length ? formatRange(quote.min, quote.max) : 'Noch offen'],
      ['Steuerhinweis', (activeService.vatNote || 'Unverbindlich').replace(/^Unverbindlich · /, '')],
      ['Preisbasis', activeService.benchmark || 'Regionale Preisbasis'],
      ['Kontakt', contact.name || '—'],
      ['Telefon', contact.phone || '—'],
      ['Referenz', reference],
      ['Speicherung', stored ? 'Lokal in diesem Browser' : 'Nur in dieser Sitzung']
    ];

    dom.successSummary.innerHTML = summaryRows.map(([label, value]) => `
      <div class="success-summary__row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('') + `
      <div class="success-summary__row success-summary__row--total"><span>Deine Orientierung</span><strong class="success-summary__total">${quote.lines.length ? formatRange(quote.min, quote.max) : '—'}</strong></div>`;

    lastInquiryText = inquiryText;
    dom.successEmail.href = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryText)}`;
    dom.successEmail.textContent = 'E-Mail-Programm öffnen';
    if (dom.successGmail) dom.successGmail.href = buildGmailComposeUrl(subject, inquiryText);

    if (dom.successStatus) {
      dom.successStatus.textContent = channel === 'mailto'
        ? 'Deine Anfrage ist fertig. Dein E-Mail-Programm wird geöffnet – falls nicht, nutze die Buttons unten. Dort nur noch auf Senden klicken.'
        : 'Deine Anfrage ist fertig. Öffne Gmail oder dein E-Mail-Programm – die komplette Anfrage ist bereits eingetragen.';
    }
    if (dom.successHint) {
      dom.successHint.textContent = 'Die Anfrage ist vollständig vorbereitet. Bitte im E-Mail-Programm nur noch auf Senden klicken und Fotos bei Bedarf anhängen.';
    }

    dom.body.hidden = true;
    dom.success.hidden = false;
    dom.overlay.classList.add('is-success');
    dom.stepLabel.textContent = 'Anfrage bereit';
    dom.progress.style.width = '100%';
    dom.title.textContent = 'Anfrage vorbereitet';
    dom.eyebrow.textContent = `Referenz ${reference}`;
    dom.nav.hidden = true;
    requestAnimationFrame(() => {
      const heading = dom.success.querySelector('h2');
      if (heading) heading.focus({ preventScroll: true });
    });
  }

  async function copyInquirySummary() {
    if (!lastInquiryText) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(lastInquiryText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = lastInquiryText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      if (dom.successStatus) dom.successStatus.textContent = 'Zusammenfassung in die Zwischenablage kopiert.';
      if (dom.successCopy) {
        const original = dom.successCopy.textContent;
        dom.successCopy.textContent = 'Kopiert';
        window.setTimeout(() => { dom.successCopy.textContent = original; }, 2200);
      }
    } catch (_) {
      if (dom.successStatus) dom.successStatus.textContent = 'Kopieren war nicht möglich. Bitte den E-Mail-Button verwenden.';
    }
  }

  function submitInquiry() {
    const error = validateCurrentStep();
    if (error) {
      showStepError(error);
      return;
    }

    const quote = calculateQuote();
    const contact = answers.contact || {};
    const now = new Date();
    const reference = `OE-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const inquiry = {
      reference,
      createdAt: now.toISOString(),
      service: { id: activeService.id, title: activeService.cardTitle },
      contact: { ...contact },
      answers: sanitizeAnswersForStorage(),
      estimate: quote.lines.length ? { min: quote.min, max: quote.max } : null
    };

    let stored = true;
    try {
      localStorage.setItem(`oberland-inquiry-${reference}`, JSON.stringify(inquiry));
    } catch (_) {
      stored = false;
    }

    const inquiryText = buildInquiryText(activeService, contact, quote, reference);
    const subject = `Projektanfrage ${activeService.cardTitle} · ${reference}`;

    showSuccessState({
      reference,
      quote,
      contact,
      inquiryText,
      subject,
      stored,
      channel: 'mailto'
    });

    window.location.href = dom.successEmail.href;
  }

  function restartWizard() {
    dom.overlay.classList.remove('is-success');
    dom.body.hidden = false;
    dom.success.hidden = true;
    openPicker();
  }

  function handleOverlayKeydown(event) {
    if (!dom.overlay.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeShell();
      return;
    }

    if (event.key !== 'Tab' || !dom.overlay.classList.contains('is-open')) return;
    const focusable = Array.from(dom.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((element) => !element.closest('[hidden]') && element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleDocumentClick(event) {
    const target = event.target;
    if (!target || !(target instanceof Element)) return;

    const serviceTrigger = target.closest('[data-open-service]');
    if (serviceTrigger) {
      event.preventDefault();
      openService(
        serviceTrigger.getAttribute('data-open-service'),
        serviceTrigger.getAttribute('data-preset-service')
      );
      return;
    }

    const pickerTrigger = target.closest('[data-open-picker]');
    if (pickerTrigger) {
      event.preventDefault();
      openPicker();
      return;
    }

    const closeTrigger = target.closest('[data-close-configurator]');
    if (closeTrigger) {
      closeShell();
    }
  }

  function setupMenu() {
    if (menuToggle && mainNav) {
      menuToggle.addEventListener('click', () => {
        const open = mainNav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      });
      mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileMenu));
    }
  }

  let pinnedNavHash = '';
  let pinnedNavReached = false;

  function setupNavHighlighting() {
    if (!mainNav) return;

    const links = Array.from(mainNav.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;
    const linkByHash = new Map(links.map((link) => [link.getAttribute('href'), link]));

    const setActive = (activeLink) => {
      links.forEach((link) => {
        const active = link === activeLink;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };

    const isSectionVisible = (hash) => {
      const target = document.querySelector(hash);
      if (!target) return false;
      const section = target.closest('section, footer') || target;
      const rect = section.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const update = () => {
      if (pinnedNavHash) {
        const pinnedLink = linkByHash.get(pinnedNavHash);
        if (pinnedLink) {
          if (!pinnedNavReached) {
            const target = document.querySelector(pinnedNavHash);
            const section = target && (target.closest('section, footer') || target);
            if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.65) {
              pinnedNavReached = true;
            }
            setActive(pinnedLink);
            return;
          }
          if (isSectionVisible(pinnedNavHash)) {
            setActive(pinnedLink);
            return;
          }
        }
        pinnedNavHash = '';
        pinnedNavReached = false;
      }

      const threshold = (header ? header.getBoundingClientRect().bottom : 0) + 58;
      let activeLink = null;
      let activeTop = -Infinity;

      links.forEach((link) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        const top = target.getBoundingClientRect().top;
        if (top <= threshold && top >= activeTop) {
          activeLink = link;
          activeTop = top;
        }
      });

      setActive(activeLink || linkByHash.get('#konfigurator') || links[0]);
    };

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!linkByHash.has(hash)) return;
      pinnedNavHash = hash;
      pinnedNavReached = false;
      setActive(linkByHash.get(hash));
    });

    let ticking = false;
    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('hashchange', requestUpdate);
    update();
  }

  function setupScrollEffects() {
    if (header) {
      const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
      updateHeader();
      window.addEventListener('scroll', updateHeader, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    } else {
      document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
    }
  }

  function init() {
    cacheDom();
    if (!dom.overlay || !dom.stage) {
      console.error('Oberland Konfigurator: UI-Elemente fehlen.');
      return;
    }

    document.documentElement.classList.add('js-ready');
    hydrateIcons(document);
    renderServiceOverview();
    renderHeroServiceList();
    setupMenu();
    setupNavHighlighting();
    setupScrollEffects();

    dom.back.addEventListener('click', goBack);
    dom.next.addEventListener('click', goNext);
    dom.successRestart.addEventListener('click', restartWizard);
    if (dom.successCopy) dom.successCopy.addEventListener('click', copyInquirySummary);
    dom.stage.addEventListener('click', handleStageClick);
    dom.stage.addEventListener('input', handleStageInput);
    dom.stage.addEventListener('change', handleStageChange);
    dom.stage.addEventListener('dragover', handleDrag);
    dom.stage.addEventListener('dragleave', handleDrag);
    dom.stage.addEventListener('drop', handleDrag);
    document.addEventListener('keydown', handleOverlayKeydown);
    document.addEventListener('click', handleDocumentClick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

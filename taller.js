(() => {
  function startTracker() {
    const tracker = document.getElementById('tracker');
    if (!tracker) return;

    const stages = ['Recepción', 'Cotización', 'Autorización', 'Taller', 'Entrega'];
    const orders = [
      {
        id: 'DEMO-01',
        model: 'Chevrolet Tracker',
        service: 'Mantenimiento preventivo',
        stage: 2,
        notes: [
          'El taller recibió la Tracker y registró la solicitud de mantenimiento.',
          'La propuesta incluye cambio de aceite, filtro de aceite y revisión de niveles.',
          'La cotización está lista para que el cliente revise el valor y autorice los trabajos.',
          'El equipo de taller prepara el cambio de aceite y la revisión de niveles.',
          'Al finalizar, el taller compartirá el resumen del trabajo y coordinará la entrega.'
        ],
        quote: [
          ['Aceite y filtro', 195000],
          ['Mano de obra', 75000]
        ]
      },
      {
        id: 'DEMO-02',
        model: 'Chevrolet Onix',
        service: 'Revisión de frenos',
        stage: 4,
        notes: [
          'El taller recibió el Onix para revisar el sistema de frenos.',
          'La cotización incluyó pastillas delanteras y mano de obra.',
          'El cliente revisó la propuesta y autorizó el cambio de pastillas.',
          'El equipo cambió las pastillas y verificó el funcionamiento del sistema.',
          'El vehículo se entregó con un resumen de los trabajos realizados.'
        ],
        quote: [
          ['Pastillas delanteras', 165000],
          ['Mano de obra', 85000]
        ]
      }
    ];
    const money = new Intl.NumberFormat('es-CO', {
      style: 'currency', currency: 'COP', maximumFractionDigits: 0
    });
    let activeOrder = 0;
    let activeStage = orders[0].stage;
    let authorized = false;

    tracker.innerHTML = `
      <div class="tr-summary">
        <div class="tr-select-wrap">
          <label for="tr-order">Orden de ejemplo</label>
          <select id="tr-order"></select>
        </div>
        <div class="tr-vehicle">
          <span class="tr-service"></span>
          <h3 class="tr-model"></h3>
          <span class="tr-current"></span>
        </div>
      </div>
      <div class="tr-body">
        <ol class="tr-stages" aria-label="Etapas del servicio"></ol>
        <div class="tr-detail" id="tr-detail"></div>
      </div>
      <div class="tr-feedback" role="status" aria-live="polite"></div>`;

    const select = tracker.querySelector('#tr-order');
    const stagesList = tracker.querySelector('.tr-stages');
    const detail = tracker.querySelector('.tr-detail');
    const announce = tracker.querySelector('.tr-feedback');
    orders.forEach(({ id, model }, i) => select.add(new Option(`${id} · ${model}`, i)));

    stages.forEach((name, i) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', 'tr-detail');
      button.innerHTML = `<span class="tr-marker" aria-hidden="true"></span><span>${name}</span>`;
      item.append(button);
      stagesList.append(item);
      button.addEventListener('click', () => {
        activeStage = i;
        render();
        announce.textContent = `${name}. ${detail.querySelector('.tr-description').textContent}`;
      });
    });

    function render() {
      const order = orders[activeOrder];
      const current = activeOrder === 0 && authorized ? 3 : order.stage;
      const delivered = activeOrder === 1;
      const status = delivered ? 'Entregado' : current === 2 ? 'Por autorizar' : 'En el taller';
      tracker.querySelector('.tr-service').textContent = order.service;
      tracker.querySelector('.tr-model').textContent = order.model;
      tracker.querySelector('.tr-current').textContent = status;
      Array.from(stagesList.children).forEach((item, i) => {
        const reached = i < current || delivered;
        const state = reached ? 'Completada' : i === current ? 'En curso' : 'Pendiente';
        item.dataset.state = reached ? 'done' : i === current ? 'now' : 'next';
        const button = item.querySelector('button');
        button.setAttribute('aria-pressed', String(i === activeStage));
        button.setAttribute('aria-label', `${stages[i]}, ${state.toLowerCase()}`);
        if (i === current) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      const pending = activeStage > current;
      const description = activeOrder === 0 && authorized && activeStage === 2
        ? 'Autorizaste la propuesta de ejemplo. La orden pasó al taller.'
        : pending && activeStage === 3
          ? 'Cuando el cliente autorice la propuesta, el taller podrá iniciar los trabajos.'
          : order.notes[activeStage];
      const isQuote = activeStage === 1 || activeStage === 2;
      const total = order.quote.reduce((sum, [, price]) => sum + price, 0);
      detail.innerHTML = `
        <p class="tr-stage-status">${pending ? 'Etapa pendiente' : activeStage < current || delivered ? 'Etapa completada' : 'Etapa actual'}</p>
        <h4>${stages[activeStage]}</h4>
        <p class="tr-description">${description}</p>
        ${isQuote ? `<details class="tr-quote">
          <summary>Ver cotización de ejemplo</summary>
          <dl>${order.quote.map(([label, price]) => `<div><dt>${label}</dt><dd>${money.format(price)}</dd></div>`).join('')}
          <div class="tr-total"><dt>Total ilustrativo</dt><dd>${money.format(total)} COP</dd></div></dl>
        </details>` : ''}
        ${activeOrder === 0 && !authorized && activeStage === 2 ? '<button class="tr-action" type="button" data-action="authorize">Simular autorización</button>' : ''}
        ${activeOrder === 0 && authorized ? '<button class="tr-reset" type="button" data-action="reset">Reiniciar ejemplo</button>' : ''}`;
    }

    select.addEventListener('change', () => {
      activeOrder = Number(select.value);
      activeStage = activeOrder === 0 && authorized ? 3 : orders[activeOrder].stage;
      render();
      announce.textContent = `${orders[activeOrder].model}. ${tracker.querySelector('.tr-current').textContent}.`;
    });

    detail.addEventListener('click', ({ target }) => {
      const action = target.closest('[data-action]');
      if (!action) return;
      authorized = action.dataset.action === 'authorize';
      activeStage = authorized ? 3 : 2;
      render();
      stagesList.children[activeStage].querySelector('button').focus({ preventScroll: true });
      announce.textContent = authorized
        ? 'Autorización simulada. La orden de ejemplo pasó al taller.'
        : 'Ejemplo reiniciado. La cotización está por autorizar.';
    });
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startTracker);
  else startTracker();
})();

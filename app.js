const $ = (selector) => document.querySelector(selector);
const icons = {
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.8 8.5 10 10 0 0 1-4-.9l-4.8 1.2 1.3-4.4a8.2 8.2 0 0 1-1.3-4.4A8.5 8.5 0 0 1 12 3a8.7 8.7 0 0 1 9 8.5Z"/><path d="M8 11h8m-8 3h5"/>',
  activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  car: '<path d="m4 11 2-5h12l2 5M3 11h18v7H3zM6 18v2m12-2v2M6 14h2m8 0h2"/>',
  key: '<circle cx="8" cy="9" r="5"/><path d="m12 12 8 8 2-2-2-2 1-1-2-2-1 1-3-3M7 8h.1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  heart:'<path d="M20.8 4.9a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 1 0-7.9 7.9L12 21l8.8-8.2a5.6 5.6 0 0 0 0-7.9Z"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5"/>',
  tool:'<path d="M13.5 6a6 6 0 0 0-6.2 7.2l-4.4 4.4a2.3 2.3 0 0 0 3.2 3.2l4.5-4.5a6 6 0 0 0 7-7.6L14 12l-3-3 3.5-3.5Z"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="m3 7 12-4 2 3m4 5h-5v4h5"/>',
  shield:'<path d="m12 3 8 3v5c0 5-4.5 8-8 10-3.5-2-8-5-8-10V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  external:'<path d="M14 3h7v7m0-7L10 14m1-8H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
function icon(name) {
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach((node) => node.outerHTML = icon(node.dataset.icon));

function whatsapp(message) {
  const text = 'Hola, te contactamos desde la página de demostración de Autolarte. ' + message;
  return 'https://wa.me/576044449545?text=' + encodeURIComponent(text);
}
document.querySelectorAll('[data-wa]').forEach((link) => {
  link.href = whatsapp(link.dataset.wa);
  link.target = '_blank';
  link.rel = 'noopener';
});

const navToggle = $('.nav-toggle');
function showMenu(open) {
  $('#site-nav').classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  navToggle.innerHTML = icon(open ? 'x' : 'menu');
}
navToggle.addEventListener('click', () => showMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
$('#site-nav').addEventListener('click', () => showMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    navToggle.focus();
  }
});

const catalog = window.vehicles || [];
const storageKey = 'autolarte-demo:guardados-v1';
let saved;
try {
  const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
  saved = new Set(catalog.filter((item) => Array.isArray(ids) && ids.includes(item.id)).map((item) => item.id));
} catch { saved = new Set(); }
let condition = 'Todos';
let onlySaved = false;
const priceFormat = new Intl.NumberFormat('es-CO', {style:'currency',currency:'COP',maximumFractionDigits:0});
const clean = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (symbol) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[symbol]));
}
function cardMarkup(car) {
  const label = escapeText(car.brand + ' ' + car.name);
  const meta = [car.body, car.fuel, car.year].filter(Boolean).map(escapeText).join(' · ');
  return '<article class="car">' +
    '<div class="car-photo"><img loading="lazy" src="' + escapeText(car.photo) + '" alt="' + label + '"><span class="condition">' + escapeText(car.condition) + '</span></div>' +
    '<div class="car-info"><p class="car-brand">' + escapeText(car.brand) + '</p><h3>' + escapeText(car.name) + '</h3><p class="car-meta">' + meta + '</p>' +
    '<div class="car-tail"><button class="open-car" data-open="' + escapeText(car.id) + '" aria-label="Ver ficha de ' + label + '">Ver ficha</button>' + icon('info') + '</div></div>' +
    '<button type="button" class="save" data-save="' + escapeText(car.id) + '" aria-label="Guardar ' + label + '" aria-pressed="' + saved.has(car.id) + '">' + icon('heart') + '</button></article>';
}
function renderCars() {
  const query = clean($('#search').value);
  const items = catalog.filter((car) =>
    (condition === 'Todos' || car.condition === condition) &&
    (!onlySaved || saved.has(car.id)) &&
    clean(car.brand + ' ' + car.name).includes(query)
  );
  document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === condition)));
  $('#saved-filter').setAttribute('aria-pressed', String(onlySaved));
  $('#save-count').textContent = saved.size;
  $('#result-count').textContent = items.length + (items.length === 1 ? ' vehículo en la selección' : ' vehículos en la selección');
  $('#cars').innerHTML = items.map(cardMarkup).join('');
  $('#empty').hidden = items.length > 0;
  $('#empty-text').textContent = onlySaved && !saved.size ? 'Toca el corazón de un vehículo para guardarlo en este dispositivo.' : 'Prueba con otra marca o modelo, o cambia los filtros.';
}
function clearFilters(next = 'Todos') {
  condition = next;
  onlySaved = false;
  $('#search').value = '';
  renderCars();
}
document.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { condition = b.dataset.filter; renderCars(); }));
document.querySelectorAll('[data-quick]').forEach((a) => a.addEventListener('click', () => clearFilters(a.dataset.quick)));
$('#search').addEventListener('input', renderCars);
$('#reset').addEventListener('click', () => { clearFilters(); $('#search').focus(); });
$('#saved-filter').addEventListener('click', () => { onlySaved = !onlySaved; renderCars(); });
$('#cars').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.save) {
    const id = button.dataset.save;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch { /* Keep saved cars in memory for this visit. */ }
    renderCars();
    (Array.from(document.querySelectorAll('[data-save]')).find((b) => b.dataset.save === id) || $('#saved-filter')).focus({preventScroll:true});
  } else if (button.dataset.open) {
    const car = catalog.find((item) => item.id === button.dataset.open);
    if (car) openDetails(car);
  }
});
function openDetails(car) {
  const model = car.brand + ' ' + car.name;
  const attributes = [['Estado',car.condition],['Carrocería',car.body],['Motor',car.fuel],['Transmisión',car.transmission],['Año',car.year],['Precio de referencia',car.price ? priceFormat.format(car.price) + ' COP' : 'Consultar con asesor']];
  $('#detail').innerHTML = '<img class="detail-img" src="' + escapeText(car.photo) + '" alt="' + escapeText(model) + '"><div class="detail-body">' +
    '<p class="mini-label">' + escapeText(car.brand) + ' · ' + escapeText(car.condition) + '</p><h2 id="detail-title">' + escapeText(car.name) + '</h2>' +
    '<p>' + escapeText(car.description) + '</p><dl class="specs">' +
    attributes.filter((pair) => pair[1]).map(([key,value]) => '<div class="spec"><dt>' + escapeText(key) + '</dt><dd>' + escapeText(value) + '</dd></div>').join('') +
    '</dl><div class="detail-actions"><a class="btn primary" href="' + escapeText(whatsapp('Me interesa el ' + model + '. ¿Me confirman el precio y la disponibilidad?')) + '" target="_blank" rel="noopener">' + icon('chat') + ' Consultar por WhatsApp</a>' +
    '<a class="detail-link" href="' + escapeText(car.source) + '" target="_blank" rel="noopener">Ver fuente oficial</a></div></div>';
  $('#car-dialog').showModal();
  $('#close-dialog').focus({preventScroll:true});
}
$('#close-dialog').addEventListener('click', () => $('#car-dialog').close());
$('#car-dialog').addEventListener('click', (event) => {
  const rect = event.currentTarget.getBoundingClientRect();
  if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) event.currentTarget.close();
});
renderCars();

const weekdays = 'Lun–vie 8:00 a. m.–6:00 p. m. · Sáb 8:00 a. m.–4:00 p. m.';
const branches = [
  {name:'Palacé', city:'Medellín', address:'Carrera 50 #32-16', hours:weekdays + ' · Dom 10:00 a. m.–2:00 p. m.'},
  {name:'Sur', city:'Itagüí', address:'Carrera 42 #85-05, Autopista Sur', hours:weekdays + ' · Dom 10:00 a. m.–2:00 p. m.'},
  {name:'Bello', city:'Bello', address:'Diagonal 51 #42-20', hours:weekdays + ' · Dom 10:00 a. m.–2:00 p. m.'},
  {name:'Viva Envigado', city:'Envigado', address:'Carrera 48 #32B Sur-139, local 346', hours:weekdays + ' · Dom 11:00 a. m.–7:00 p. m.'},
  {name:'Rionegro', city:'Rionegro', address:'Carrera 50 #44A-32', hours:'Lun–vie 7:00 a. m.–5:30 p. m. · Sáb 8:00 a. m.–12:30 p. m. · Dom 11:00 a. m.–7:00 p. m.'}
];
function showBranch(index) {
  Array.from($('#branches').children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  const branch = branches[index];
  const query = encodeURIComponent(['Autolarte',branch.address,branch.city,'Antioquia','Colombia'].join(', '));
  $('#branch-card').innerHTML = '<p class="mini-label">Vitrina Chevrolet · ' + branch.city + '</p><h3 class="branch-title">' + branch.name + '</h3><p>' + branch.address + '</p><p class="hours">' + branch.hours +
    '</p><a class="map-link" href="https://www.google.com/maps/search/?api=1&query=' + query + '" target="_blank" rel="noopener">' + icon('pin') + ' Ver en Google Maps</a>';
}
branches.forEach((branch, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = branch.name === 'Sur' ? 'Itagüí' : branch.name;
  button.addEventListener('click', () => showBranch(index));
  $('#branches').append(button);
});
showBranch(0);

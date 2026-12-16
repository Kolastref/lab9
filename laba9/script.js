// ПР №8 — TurboFix Auto. JavaScript: змінні, функції, об'єкти, DOM, події.
'use strict';

// 1. Дані: масив об'єктів
const services = [
  { id: 's1', name: "Комп'ютерна діагностика", cat: 'Діагностика',   price: 400,  text: 'Зчитування помилок, перевірка датчиків і систем двигуна.' },
  { id: 's2', name: 'Діагностика ходової',     cat: 'Діагностика',   price: 300,  text: 'Огляд підвіски, рульового керування та сайлентблоків.' },
  { id: 's3', name: 'Заміна оливи і фільтрів', cat: 'Обслуговування', price: 500,  text: 'Моторна олива, масляний і повітряний фільтри.' },
  { id: 's4', name: 'Заміна гальмівних колодок', cat: 'Ремонт',       price: 700,  text: 'Передня або задня вісь, перевірка дисків і рідини.' },
  { id: 's5', name: 'Заміна ременя ГРМ',       cat: 'Ремонт',        price: 2500, text: 'Комплект ГРМ, помпа, перевірка роликів.' },
  { id: 's6', name: 'Шиномонтаж (4 колеса)',   cat: 'Шини',          price: 800,  text: 'Зняття, монтаж, балансування, сезонна заміна.' },
  { id: 's7', name: 'Розвал-сходження',        cat: 'Шини',          price: 900,  text: 'Комп\'ютерне регулювання кутів встановлення коліс.' },
  { id: 's8', name: 'Ремонт електрики',        cat: 'Ремонт',        price: 600,  text: 'Пошук несправностей, генератор, стартер, проводка.' }
];

const grid = document.getElementById('services-grid');
const filters = document.getElementById('filters');
const selected = new Set();           // id вибраних послуг для калькулятора

// 2. Калькулятор: оновлення підсумку
function updateCalc() {
  const sum = services.filter(s => selected.has(s.id)).reduce((acc, s) => acc + s.price, 0);
  document.getElementById('calc-count').textContent = selected.size;
  document.getElementById('calc-sum').textContent = sum.toLocaleString('uk-UA');
  console.log('Калькулятор:', [...selected], 'сума =', sum);
}

// 3. Динамічне створення картки послуги
function createCard(s) {
  const card = document.createElement('article');
  card.className = 'service' + (selected.has(s.id) ? ' selected' : '');

  const tag = document.createElement('span');
  tag.className = 'tag';
  tag.textContent = s.cat;
  const h3 = document.createElement('h3');
  h3.textContent = s.name;
  const p = document.createElement('p');
  p.textContent = s.text;
  const price = document.createElement('b');
  price.className = 'price';
  price.textContent = `від ${s.price} грн`;

  const label = document.createElement('label');
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = selected.has(s.id);
  cb.addEventListener('change', () => {          // подія change
    cb.checked ? selected.add(s.id) : selected.delete(s.id);
    card.classList.toggle('selected', cb.checked);
    updateCalc();
  });
  label.append(cb, ' Додати до розрахунку');

  card.append(tag, h3, p, price, label);
  return card;
}

function renderServices(cat = 'Усі') {
  grid.innerHTML = '';
  const list = cat === 'Усі' ? services : services.filter(s => s.cat === cat);
  list.forEach(s => grid.appendChild(createCard(s)));
  console.log(`Показано послуг: ${list.length} (категорія: ${cat})`);
}

// 4. Кнопки-фільтри з унікальних категорій
['Усі', ...new Set(services.map(s => s.cat))].forEach((cat, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'filter-btn' + (i === 0 ? ' active' : '');
  b.textContent = cat;
  b.addEventListener('click', () => {
    filters.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    renderServices(cat);
  });
  filters.appendChild(b);
});
renderServices();

document.getElementById('calc-reset').addEventListener('click', () => {
  selected.clear();
  renderServices(filters.querySelector('.active').textContent);
  updateCalc();
});

// 5. Зміна стилів: темна / світла тема
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  themeBtn.textContent = dark ? '☀ Світла тема' : '🌙 Темна тема';
});

// 6. Індикатор «Зараз відкрито / зачинено» (об'єкт Date)
function updateOpenStatus() {
  const now = new Date();
  const day = now.getDay();                       // 0 — неділя
  const hour = now.getHours() + now.getMinutes() / 60;
  let open = false;
  if (day >= 1 && day <= 5) open = hour >= 8 && hour < 19;
  if (day === 6) open = hour >= 9 && hour < 16;
  const el = document.getElementById('open-status');
  el.textContent = open ? 'Зараз відкрито' : 'Зараз зачинено';
  el.className = 'open-status ' + (open ? 'open' : 'closed');
}
updateOpenStatus();

// 7. Форма запису: список послуг, перевірка, подія input та submit
const select = document.getElementById('service');
services.forEach(s => select.add(new Option(`${s.name} — від ${s.price} грн`, s.id)));

const phone = document.getElementById('phone');
phone.addEventListener('input', () => {           // залишаємо лише цифри
  phone.value = phone.value.replace(/\D/g, '');
});

const form = document.getElementById('booking');
const error = document.getElementById('form-error');
const list = document.getElementById('requests-list');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nameInput = document.getElementById('name');
  const name = nameInput.value.trim();
  const errors = [];
  nameInput.classList.toggle('invalid', name.length < 2);
  phone.classList.toggle('invalid', !/^0\d{9}$/.test(phone.value));
  if (name.length < 2) errors.push("введіть ім'я (мінімум 2 символи)");
  if (!/^0\d{9}$/.test(phone.value)) errors.push('телефон має містити 10 цифр і починатися з 0');
  error.hidden = errors.length === 0;
  error.textContent = 'Перевірте: ' + errors.join('; ') + '.';
  if (errors.length) { console.warn('Помилки форми:', errors); return; }

  const empty = list.querySelector('.empty');
  if (empty) empty.remove();
  const li = document.createElement('li');
  li.textContent = `${name}, ${phone.value} — ${select.options[select.selectedIndex].text}`;
  list.prepend(li);
  form.reset();
  console.log('Нова заявка:', li.textContent);
});

// 8. Кнопка «Нагору»: подія scroll
const toTop = document.getElementById('to-top');
window.addEventListener('scroll', () => { toTop.hidden = window.scrollY < 400; });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ================= ПР №9: мобільне меню («бургер») =================
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.classList.toggle('active', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
}

burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

// закриваємо меню після вибору пункту, по Escape та при переході на широкий екран
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

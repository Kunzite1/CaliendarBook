'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeText = text => String(text).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const sheet = $('#sheet');
const days = $('#days');
const toast = $('#toast');
const storageKey = 'caliendarbook.demo.2';
const defaultPrefs = { lunar: true, large: false, sunday: false };
let month = monthOf(currentDate());
let storageAvailable = true;
function loadBook() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved);

    // Leave the old prototype's data untouched and copy only dated notes and tasks.
    const previous = JSON.parse(localStorage.getItem('caliendarbook.demo.1'));
    if (previous) {
      const prefs = { ...defaultPrefs };
      for (const key of Object.keys(prefs)) prefs[key] = previous.prefs[key] ?? prefs[key];
      const entries = previous.entries
        .filter(entry => entry.type === 'note' || entry.type === 'todo')
        .map(({ id, date, text, ink, type, done, sample }) => ({ id, date, text, ink, type, done, sample }));
      return { prefs, entries };
    }
  } catch {
    storageAvailable = false;
  }
  return { prefs: { ...defaultPrefs }, entries: exampleBook(month) };
}
const data = loadBook();

let toastTimer;
function notify(text, undo) {
  clearTimeout(toastTimer);
  (sheet.open ? sheet : document.body).append(toast);
  toast.textContent = text;
  if (undo) {
    const button = document.createElement('button');
    button.textContent = '撤销';
    button.onclick = () => { undo(); toast.hidden = true; };
    toast.append(button);
  }
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, undo ? 4800 : 2400);
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

const recordsOn = key => data.entries.filter(entry => entry.date === key);
const findRecord = id => data.entries.find(entry => entry.id === id);
const titleFor = date => {
  const d = localDate(date);
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日　周${weekCN[d.getDay()]}`;
};
function iconButton(action, name, label) {
  return `<button type="button" class="icon-btn" data-action="${action}" aria-label="${label}" title="${label}">${icon(name)}</button>`;
}

for (const el of $$('[data-icon]')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
$('.paging').innerHTML = iconButton('prev', 'left', '上个月') +
  '<button class="today-btn" data-action="today">今天</button>' + iconButton('next', 'right', '下个月');

function recordRow(item) {
  const check = item.type === 'todo'
    ? `<button type="button" class="tick" role="checkbox" aria-checked="${item.done}"
        aria-label="${escapeText(item.text)}" data-check="${item.id}"><span>${icon('check')}</span></button>`
    : `<span class="bullet ${item.ink}"></span>`;
  return `<div class="record-row ${item.done ? 'done' : ''}">${check}
    <button type="button" class="row-text ${item.ink}" data-edit="${item.id}">${escapeText(item.text)}</button>
  </div>`;
}

function cellHTML(key, today) {
  const d = localDate(key);
  const other = monthOf(key) !== month;
  const { short, festival } = dayInfo(key);
  const items = recordsOn(key);
  const classes = ['day', other ? 'outside' : '', [0, 6].includes(d.getDay()) ? 'weekend' : '', key === today ? 'today' : ''];
  const notes = items.map(item =>
    `<span class="entry ${item.ink} ${item.done ? 'done' : ''}" data-record="${item.id}">${escapeText(item.text)}</span>`
  ).join('');
  return `<button class="${classes.join(' ')}" data-date="${key}" ${key < '1901-01-01' || key > '2099-12-31' ? 'disabled' : ''} ${key === today ? 'aria-current="date"' : ''}
      aria-label="${titleFor(key)}，${items.length} 条记录">
    <span class="day-heading">
      <span class="num">${d.getDate()}</span>
      <span class="lunar ${festival ? 'holiday' : ''}">${festival ? festival.replace(/(.{2})节$/, '$1<span class="suffix">节</span>') : (data.prefs.lunar ? short : '')}</span>
    </span>
    <span class="entries">${notes}</span>
  </button>`;
}

function renderGrid() {
  const start = data.prefs.sunday ? 0 : 1;
  const today = currentDate();
  const cells = monthCells(month, start);
  $('#weekdays').innerHTML = weekCN.map((_, index) => {
    const i = (index + start) % 7;
    return `<span class="${i === 0 || i === 6 ? 'weekend' : ''}">周${weekCN[i]}</span>`;
  }).join('');
  days.style.setProperty('--weeks', cells.length / 7);
  days.innerHTML = cells.map(key => cellHTML(key, today)).join('');
  fitEntries();
}

// Reserve a line for the remaining count when the date cell fills up.
function fitEntries() {
  for (const el of $$('.overflow')) el.remove();
  for (const el of $$('.entry.fold, .entry.compact-line')) el.classList.remove('fold', 'compact-line');
  const sizes = $$('.entries').map(group => ({
    group, height: group.clientHeight,
    items: [...group.children].map(el => ({ el, height: el.offsetHeight }))
  }));
  for (const { group, height, items } of sizes) {
    if (!items.length || items.reduce((n, i) => n + i.height, 0) <= height) continue;
    let used = 0, shown = 0;
    for (const item of items) {
      if (used + item.height > height - 16 && shown) break;
      used += item.height;
      shown++;
    }
    if (shown < items.length) {
      if (used + 16 > height) group.firstElementChild.classList.add('compact-line');
      for (const item of items.slice(shown)) item.el.classList.add('fold');
      group.insertAdjacentHTML('beforeend', `<span class="overflow">+${items.length - shown}</span>`);
    }
  }
}
new ResizeObserver(fitEntries).observe(days);

function render() {
  const [year, m] = month.split('-');
  document.body.classList.toggle('large', !!data.prefs.large);
  $('.month-title').setAttribute('aria-label', `${year} 年 ${Number(m)} 月，选择年月`);
  $('#year-number').textContent = year + ' 年';
  $('#month-number').textContent = m;
  $('#english').textContent = monthEN[Number(m) - 1];
  renderGrid();
}

function goTo(next) {
  if (next < '1901-01' || next > '2099-12') return;
  const direction = next.localeCompare(month);
  month = next;
  render();
  window.scrollTo(0, 0);
  if (direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('#calendar').animate([{ opacity: .5, transform: `translateX(${direction * 12}px)` }, { opacity: 1, transform: 'none' }], { duration: 190 });
  }
}

function refresh() {
  persist();
  render();
  if (!storageAvailable) notify('浏览器存储不可用，本次修改仅在当前页面保留');
}

function showSheet(name, title, content) {
  document.body.append(toast);
  toast.hidden = true;
  delete sheet.dataset.modified;
  sheet.className = name;
  sheet.innerHTML = `<header class="sheet-header"><h2 id="sheet-title">${title}</h2>
    ${iconButton('close', 'close', '关闭')}</header>${content}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}

function showMonths(year = Number(month.slice(0, 4))) {
  showSheet('picker', '选择年月', `
    <div class="year-picker">${iconButton('year-back', 'left', '上一年')}<b id="pick-year">${year}</b>${iconButton('year-next', 'right', '下一年')}</div>
    <div class="month-picker">${monthEN.map((_, index) => {
      const key = year + '-' + pad(index + 1);
      return `<button aria-pressed="${month === key}" data-month="${key}">${index + 1} 月</button>`;
    }).join('')}</div>
    <button class="back-today" data-action="today">回到今天</button>`);
}

function showSettings() {
  const options = { lunar: '显示农历', large: '放大格内文字', sunday: '周日作为每周第一天' };
  showSheet('settings', '显示设置', Object.entries(options).map(([name, label]) =>
    `<label class="pref">${label}<input type="checkbox" role="switch" data-pref="${name}" ${data.prefs[name] ? 'checked' : ''}></label>`
  ).join('') + `
    <p class="muted">${storageAvailable ? '记录保存在当前浏览器中。' : '浏览器存储不可用，关闭后记录将丢失。'}</p>
    ${data.entries.some(entry => entry.sample)
    ? '<button class="text-action" data-action="clear">清除未改动的示例记录</button>' : ''}`);
}

function dayTitle(key) {
  const { lunar, festival } = dayInfo(key);
  const year = key.slice(0, 4) === currentDate().slice(0, 4) ? '' : key.slice(0, 4) + ' 年 ';
  return `<label class="date-field">${year}${titleFor(key)}${icon('down')}
    <input type="date" aria-label="调整日期" min="1901-01-01" max="2099-12-31" value="${key}"></label>
    <small>${[data.prefs.lunar && lunar, festival].filter(Boolean).join(' · ')}</small>`;
}

const inks = { black: '墨黑', blue: '蓝墨', red: '朱红' };
function penTools(item) {
  return `<div class="pen-tools">
    <div class="kind">
      <button type="button" data-kind="note" aria-pressed="${item.type === 'note'}">记事</button>
      <button type="button" data-kind="todo" aria-pressed="${item.type === 'todo'}">待办</button>
    </div>
    <div class="ink-tools">
      ${Object.entries(inks).map(([ink, name]) =>
        `<button type="button" data-ink="${ink}" class="ink ${ink}" aria-label="${name}" title="${name}" aria-pressed="${item.ink === ink}"></button>`).join('')}
    </div>
  </div>`;
}

function openEditor(key, original = null) {
  const draft = original ? { ...original } : { date: key, type: 'note', ink: 'black', done: false, text: '' };
  showSheet('editor', dayTitle(key), `
    ${original ? '' : '<div id="related"></div>'}
    <form id="editor">
      ${penTools(draft)}
      <textarea aria-label="记录内容" placeholder="写下这一天的事…" required rows="3" maxlength="240"></textarea>
      <div class="form-end">
        ${original ? '<button type="button" class="delete">' + icon('bin') + '删除</button>' : ''}
        <button type="button" class="cancel" data-action="close">取消</button>
        <button class="primary" type="submit">保存</button>
      </div>
    </form>`);
  const form = $('#editor'), input = form.querySelector('textarea');
  input.value = draft.text;
  function updateForm() {
    form.querySelector('[type=submit]').disabled = !input.value.trim();
    input.className = draft.ink;
  }
  if (!original) renderRelated(key);
  input.oninput = () => {
    if (input.value !== draft.text) sheet.dataset.modified = 'yes';
    else delete sheet.dataset.modified;
    updateForm();
  };
  updateForm();
  $('#sheet-title').onchange = event => {
    if (event.target.value && event.target.validity.valid) draft.date = event.target.value;
    $('#sheet-title').innerHTML = dayTitle(draft.date);
    if (!original) renderRelated(draft.date);
  };
  form.onclick = event => {
    const btn = event.target.closest('[data-kind], [data-ink]');
    if (!btn) return;
    const option = btn.dataset.kind ? 'kind' : 'ink';
    draft[option === 'kind' ? 'type' : 'ink'] = btn.dataset[option];
    form.querySelectorAll('[data-' + option + ']').forEach(el => el.setAttribute('aria-pressed', el === btn));
    updateForm();
  };
  if (original) $('.delete').onclick = () => {
    const index = data.entries.indexOf(original);
    data.entries.splice(index, 1);
    sheet.close();
    refresh();
    notify('已删除', () => {
      data.entries.splice(index, 0, original);
      refresh();
    });
  };
  form.onsubmit = event => {
    event.preventDefault();
    draft.text = input.value.trim();
    if (!draft.text) return;
    draft.sample = false;
    if (draft.type !== 'todo') draft.done = false;
    if (original) Object.assign(original, draft);
    else data.entries.push({ ...draft, id: Date.now().toString(36) });
    month = monthOf(draft.date);
    sheet.close();
    refresh();
    if (storageAvailable) notify('已保存');
  };
  if (original || !recordsOn(key).length) input.focus();
  else {
    const heading = $('#sheet-title');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function renderRelated(key) {
  $('#related').innerHTML = recordsOn(key).map(recordRow).join('');
}

function checkItem(item) {
  item.done = !item.done;
  item.sample = false;
  refresh();
  if ($('#related')) renderRelated(item.date);
}

const actions = {
  prev: () => goTo(shiftMonth(month, -1)),
  next: () => goTo(shiftMonth(month, 1)),
  today: () => { sheet.close(); goTo(monthOf(currentDate())); },
  months: () => showMonths(),
  'year-back': () => showMonths(Math.max(1901, Number($('#pick-year').textContent) - 1)),
  'year-next': () => showMonths(Math.min(2099, Number($('#pick-year').textContent) + 1)),
  settings: showSettings,
  close: () => sheet.close(),
  clear: () => {
    const previous = data.entries;
    data.entries = previous.filter(item => !item.sample);
    refresh();
    showSettings();
    notify('已清除示例', () => { data.entries = previous; refresh(); showSettings(); });
  }
};

document.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  const args = target.dataset;
  if (args.action) actions[args.action]?.();
  else if (args.month) { sheet.close(); goTo(args.month); }
  else if (args.date) openEditor(args.date);
  else if (args.edit) {
    const item = findRecord(args.edit);
    openEditor(item.date, item);
  } else if (args.check) checkItem(findRecord(args.check));
});
sheet.addEventListener('change', event => {
  const name = event.target.dataset.pref;
  if (!name) return;
  data.prefs[name] = event.target.checked;
  refresh();
});
sheet.addEventListener('click', event => {
  if (event.target !== sheet || sheet.dataset.modified) return;
  const { top, bottom, left, right } = sheet.getBoundingClientRect();
  if (event.clientY < top || event.clientY > bottom || event.clientX < left || event.clientX > right) sheet.close();
});
document.addEventListener('keydown', event => {
  if (sheet.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'ArrowLeft') actions.prev();
  if (event.key === 'ArrowRight') actions.next();
});

render();
persist();
if (!storageAvailable) notify('此浏览器不能保存记录，仅可临时体验');

// A horizontal swipe turns the page. Holding a line first picks up just that record.
let gesture = null;
let blockTap = false;
function pointAt(event) {
  const { clientX: x, clientY: y } = event;
  const target = document.elementFromPoint(x, y)?.closest('.day');
  gesture.label.style.left = x + 'px';
  gesture.label.style.top = y + 'px';
  gesture.target?.classList.remove('drop');
  target?.classList.add('drop');
  gesture.target = target;
}

function endGesture() {
  if (!gesture) return;
  clearTimeout(gesture.hold);
  gesture.label?.remove();
  gesture.target?.classList.remove('drop');
  gesture = null;
}

days.addEventListener('contextmenu', event => event.preventDefault());
days.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return endGesture();
  blockTap = false;
  const entry = event.target.closest('[data-record]');
  const item = entry && findRecord(entry.dataset.record);
  gesture = { x: event.clientX, y: event.clientY, id: event.pointerId, item };
  if (item) {
    gesture.hold = setTimeout(() => {
      const label = document.createElement('span');
      label.className = 'drag-label ' + item.ink;
      label.textContent = item.text;
      document.body.append(label);
      gesture.label = label;
      days.setPointerCapture(event.pointerId);
      pointAt(event);
    }, 430);
  }
});
days.addEventListener('pointermove', event => {
  if (event.pointerId !== gesture?.id) return;
  if (gesture.label) return pointAt(event);
  if (Math.hypot(gesture.x - event.clientX, gesture.y - event.clientY) > 9) clearTimeout(gesture.hold);
});
days.addEventListener('pointerup', event => {
  if (event.pointerId !== gesture?.id) return;
  const { label, item, target, x, y } = gesture;
  const dx = event.clientX - x;
  const dy = event.clientY - y;
  endGesture();
  if (label) {
    blockTap = true;
    const dest = target?.dataset.date;
    if (!dest || item.date === dest || dest < '1901-01-01' || dest > '2099-12-31') return;
    const before = { ...item };
    item.date = dest;
    item.sample = false;
    refresh();
    notify('已移至 ' + titleFor(dest), () => { Object.assign(item, before); refresh(); });
  } else if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) {
    blockTap = true;
    goTo(shiftMonth(month, dx < 0 ? 1 : -1));
  } else if (Math.hypot(dx, dy) > 12) blockTap = true;
});
days.addEventListener('pointercancel', endGesture);
days.addEventListener('pointerleave', () => { if (!gesture?.label) endGesture(); });
days.addEventListener('click', event => {
  if (blockTap && event.detail) event.stopPropagation();
  blockTap = false;
}, true);
window.addEventListener('blur', endGesture);

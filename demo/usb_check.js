// Runs only at /check/ on the USB preview server. Only measurements and results leave the page.
window.addEventListener('load', async () => {
  const results = { width: innerWidth, height: innerHeight, dpr: devicePixelRatio };
  const click = selector => document.querySelector(selector).click();
  const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  function fits() {
    const end = document.querySelector('.day:last-child').getBoundingClientRect();
    return document.documentElement.scrollWidth <= innerWidth && Math.abs(end.bottom - innerHeight) < 1;
  }
  try {
    if (!storageKey.startsWith('caliendarbook.usb-test.')) throw new Error('Missing test storage');
    await frame();
    results.current = fits();
    results.rowHeight = document.querySelector('.day').clientHeight;
    const first = document.querySelector('[data-date]:not(.outside)').dataset.date;
    click('[data-action="next"]');
    click('[data-action="prev"]');
    results.month = document.querySelector('[data-date]:not(.outside)').dataset.date === first;
    goTo('2026-08');
    await frame();
    results.sixWeeks = document.querySelectorAll('.day').length === 42 && fits();
    click('.day:last-child');
    click('[data-kind="todo"]');
    const input = document.querySelector('textarea');
    input.value = '真机测试';
    input.dispatchEvent(new Event('input'));
    click('#editor [type="submit"]');
    const saved = JSON.parse(localStorage.getItem(storageKey)).entries.at(-1);
    results.save = saved.text === '真机测试' && saved.type === 'todo';
    click('[data-date="' + saved.date + '"]');
    click('[data-check="' + saved.id + '"]');
    results.done = document.querySelector('[data-check="' + saved.id + '"]').getAttribute('aria-checked') === 'true';
    click('[data-edit="' + saved.id + '"]');
    click('.delete');
    results.remove = !document.querySelector('[data-record="' + saved.id + '"]');
    click('#toast button');
    results.undo = !!document.querySelector('[data-record="' + saved.id + '"]');
  } catch (err) {
    results.error = err.name;
  } finally {
    if (typeof storageKey === 'string' && storageKey.startsWith('caliendarbook.usb-test.')) {
      try { localStorage.removeItem(storageKey); } catch { results.cleanup = false; }
    }
  }
  await fetch('/result', {method: 'POST', body: JSON.stringify(results)});
  location.replace('/');
});

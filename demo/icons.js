const paths = {
  settings: '<path d="M9.5 3.5 10 2h4l.5 1.5 2.2 1.3 1.7-.3 2 3.5-1.2 1.4v.3a8 8 0 0 1 0 4.6v.3l1.2 1.4-2 3.5-1.7-.3-2.2 1.3L14 22h-4l-.5-1.5-2.2-1.3-1.7.3-2-3.5 1.2-1.4v-.3a8 8 0 0 1 0-4.6v-.3L3.6 8l2-3.5 1.7.3Z"/><circle cx="12" cy="12" r="3.4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path stroke-width="2.7" d="m5 12 4.5 4.5L19 7"/>',
  bin: '<path d="M3 6h18M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M9 6V3h6v3m-5 5v6m4-6v6"/>',
};

function icon(name) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// HearthLedger app: routing, month navigation, and every control on the
// page. Views render HTML strings; this module drops them into #view and
// wires the forms and buttons with event delegation — no inline handlers.

import {
  addGoal,
  addToGoal,
  addTransaction,
  categoryById,
  createStore,
  deleteTransaction,
  fmtCents,
  kindOf,
  monthKeyOf,
  monthLabel,
  setBudget,
  shiftMonth,
  updateTransaction,
} from './data.js';
import {
  renderCategories,
  renderDashboard,
  renderGoals,
  renderReports,
  renderTransactions,
} from './views.js';

const store = createStore(typeof localStorage !== 'undefined' ? localStorage : null);
const viewEl = document.getElementById('view');
const monthEl = document.getElementById('current-month');
const prevBtn = document.getElementById('prev-month');
const nextBtn = document.getElementById('next-month');
const navLinks = [...document.querySelectorAll('.main-nav a')];

const ui = { q: '', cat: '', kind: '', today: new Date().toISOString().slice(0, 10) };
let month = '2026-11';

const ROUTES = {
  '': renderDashboard,
  transactions: (state, m) => renderTransactions(state, m, ui),
  categories: renderCategories,
  goals: (state) => renderGoals(state),
  reports: renderReports,
};

function route() {
  const hash = (location.hash || '#/').replace(/^#\/?/, '');
  const name = hash.split('/')[0];
  const render = ROUTES[name] || ROUTES[''];
  viewEl.innerHTML = render(store.get(), month);
  navLinks.forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '').split('/')[0];
    if (target === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  monthEl.textContent = monthLabel(month);
}

function rerender() {
  route();
}

function dollarsToCents(value) {
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

viewEl.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();

  if (form.id === 'add-form') {
    const cents = dollarsToCents(form.amount.value);
    const note = form.note.value.trim();
    const date = form.date.value;
    const status = document.getElementById('add-note');
    if (cents === null || !note || !date || !categoryById(form.cat.value)) {
      status.textContent = 'Check the fields: a date, a note, a category and an amount over $0.';
      return;
    }
    addTransaction(store, { date, note, cat: form.cat.value, cents });
    if (monthKeyOf(date) !== month) month = monthKeyOf(date);
    status.textContent = `Added ${note} — ${fmtCents(cents)}.`;
    form.reset();
    form.date.value = ui.today;
    rerender();
    return;
  }

  if (form.classList.contains('budget-form')) {
    const cents = dollarsToCents(form.plan.value);
    if (cents === null && Number(form.plan.value) !== 0) return;
    setBudget(store, form.dataset.cat, cents === null ? 0 : cents);
    rerender();
    return;
  }

  if (form.classList.contains('goal-form')) {
    const cents = dollarsToCents(form.amount.value);
    if (cents === null) return;
    addToGoal(store, form.dataset.goal, cents);
    rerender();
    return;
  }

  if (form.id === 'goal-form') {
    const target = dollarsToCents(form.target.value);
    const name = form.name.value.trim();
    const status = document.getElementById('goal-note');
    if (target === null || !name) {
      status.textContent = 'Give the goal a name and a target over $0.';
      return;
    }
    addGoal(store, { name, target, note: form.note.value });
    status.textContent = `Created the goal “${name}”.`;
    form.reset();
    rerender();
  }
});

viewEl.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-act]');
  if (!btn) return;
  const { act, id } = btn.dataset;
  const state = store.get();
  const txn = state.transactions.find((t) => t.id === id);
  if (!txn) return;

  if (act === 'delete-txn') {
    if (window.confirm(`Delete “${txn.note}” (${fmtCents(txn.cents)})?`)) {
      deleteTransaction(store, id);
      rerender();
    }
    return;
  }

  if (act === 'edit-txn') {
    const note = window.prompt('What was it?', txn.note);
    if (note === null) return;
    const amount = window.prompt('Amount ($)', (txn.cents / 100).toFixed(2));
    if (amount === null) return;
    const cents = dollarsToCents(amount);
    if (cents === null || !note.trim()) {
      window.alert('That edit needs a note and an amount over $0.');
      return;
    }
    updateTransaction(store, id, { note: note.trim(), cents });
    rerender();
  }
});

viewEl.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'f-search') {
    ui.q = el.value;
    const pos = el.selectionStart;
    rerender();
    const next = document.getElementById('f-search');
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  }
});

viewEl.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'f-kind') {
    ui.kind = el.value;
    rerender();
  }
  if (el.id === 'f-cat-filter') {
    ui.cat = el.value;
    rerender();
  }
});

prevBtn.addEventListener('click', () => {
  month = shiftMonth(month, -1);
  rerender();
});

nextBtn.addEventListener('click', () => {
  month = shiftMonth(month, 1);
  rerender();
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset the household back to its starting figures? Your changes will be lost.')) {
    store.reset();
    month = '2026-11';
    rerender();
  }
});

window.addEventListener('hashchange', route);
route();

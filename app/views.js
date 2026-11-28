// HearthLedger views: each view is a function from (state, month, ui) to an
// HTML string. Nothing here touches the network or the DOM directly — the
// router in app.js drops the string into the page and wires the controls.

import {
  CATEGORIES,
  categoryById,
  fmtCents,
  fmtSigned,
  kindOf,
  largestExpenses,
  monthLabel,
  monthlySeries,
  spendByCategory,
  totalsForMonth,
  txnsForMonth,
} from './data.js';
import { donut, meter, pairedBars } from './charts.js';

export function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function moneyCell(cents, cls = '') {
  return `<td class="num ${cls}">${fmtCents(cents)}</td>`;
}

function txnRow(t) {
  const cat = categoryById(t.cat);
  const kind = kindOf(t.cat);
  const sign = kind === 'income' ? '+' : '−';
  return `<tr>
    <td>${esc(t.date)}</td>
    <td>${esc(t.note)}</td>
    <td><span class="tag" style="--tag:${cat ? cat.color : '#666'}">${esc(cat ? cat.label : t.cat)}</span></td>
    <td class="num ${kind}">${sign}${fmtCents(t.cents)}</td>
    <td class="row-actions">
      <button type="button" data-act="edit-txn" data-id="${esc(t.id)}">Edit</button>
      <button type="button" data-act="delete-txn" data-id="${esc(t.id)}">Delete</button>
    </td>
  </tr>`;
}

export function renderDashboard(state, month) {
  const totals = totalsForMonth(state.transactions, month);
  const byCat = spendByCategory(state.transactions, month);
  const recent = txnsForMonth(state.transactions, month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const segments = byCat.map((c) => ({ label: c.label, value: c.cents, color: c.color }));
  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const topGoals = state.goals.slice(0, 2);

  return `
  <section class="hero">
    <div>
      <h1>${esc(monthLabel(month))}</h1>
      <p class="lede">Money in, money out, and what is left — for ${esc('the Marlowe household')}.</p>
    </div>
    <div class="cashflow" aria-label="Cash flow this month">
      <div class="flow-row"><span>Money in</span><strong class="income">${fmtCents(totals.income)}</strong></div>
      <div class="flow-bar in" style="width:${totals.income > 0 ? 100 : 0}%"></div>
      <div class="flow-row"><span>Money out</span><strong class="expense">${fmtCents(totals.spend + totals.saving)}</strong></div>
      <div class="flow-bar out" style="width:${totals.income > 0 ? Math.min(100, ((totals.spend + totals.saving) / totals.income) * 100).toFixed(1) : 0}%"></div>
      <div class="flow-row left"><span>Left to spend</span><strong>${fmtSigned(totals.left)}</strong></div>
    </div>
  </section>

  <section class="grid-two">
    <div class="panel">
      <h2>Where the money went</h2>
      ${donut(segments, fmtCents(totals.spend))}
      <ul class="legend">
        ${byCat.map((c) => `<li><span class="swatch" style="background:${c.color}"></span>${esc(c.label)}<b>${fmtCents(c.cents)}</b></li>`).join('')}
      </ul>
      <p><a class="link" href="#/categories">See every category budget</a></p>
    </div>

    <div class="panel">
      <h2>Budget check</h2>
      <p class="muted">Planned ${fmtCents(budgetTotal)} for the month, spent ${fmtCents(totals.spend)} on day-to-day costs.</p>
      ${byCat.slice(0, 5).map((c) => {
        const planned = state.budgets[c.cat] || 0;
        return meter(`${esc(c.label)} — ${fmtCents(c.cents)} of ${fmtCents(planned)}`, planned ? c.cents / planned : 0, planned ? `${Math.round((c.cents / planned) * 100)}%` : 'no plan', c.color);
      }).join('')}
      <h2 class="sub">Savings goals</h2>
      ${topGoals.map((g) => meter(`${esc(g.name)} — ${fmtCents(g.saved)} of ${fmtCents(g.target)}`, g.saved / g.target, `${Math.round((g.saved / g.target) * 100)}%`, '#b98a1f')).join('')}
      <p><a class="link" href="#/goals">Open savings goals</a></p>
    </div>
  </section>

  <section class="panel">
    <h2>Latest in ${esc(monthLabel(month))}</h2>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${recent.map(txnRow).join('')}</tbody>
    </table>
    <p><a class="link" href="#/transactions">All ${totals.count} transactions this month</a></p>
  </section>`;
}

export function renderTransactions(state, month, ui) {
  const all = txnsForMonth(state.transactions, month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const q = (ui.q || '').toLowerCase();
  const list = all.filter((t) => {
    if (ui.cat && t.cat !== ui.cat) return false;
    if (ui.kind && kindOf(t.cat) !== ui.kind) return false;
    if (q && !(t.note.toLowerCase().includes(q) || t.date.includes(q))) return false;
    return true;
  });
  const totals = totalsForMonth(state.transactions, month);
  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}"${ui.cat === c.id ? ' selected' : ''}>${esc(c.label)}</option>`).join('');

  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">${list.length} of ${totals.count} records in ${esc(monthLabel(month))}. Add what you spent, fix what is wrong, remove what is not yours.</p>
  </section>

  <section class="panel">
    <form id="add-form" class="add-form">
      <div class="field"><label for="f-date">Date</label><input id="f-date" name="date" type="date" required value="${esc(ui.today || '')}"></div>
      <div class="field wide"><label for="f-note">What was it?</label><input id="f-note" name="note" type="text" required maxlength="80" placeholder="Weekly shop — GreenMart"></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat" name="cat">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === 'groceries' ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="form-note" id="add-note" role="status"></p>
  </section>

  <section class="panel">
    <div class="filters">
      <input id="f-search" type="search" placeholder="Search notes or dates" value="${esc(ui.q || '')}" aria-label="Search transactions">
      <select id="f-kind" aria-label="Filter by type">
        <option value="">All types</option>
        <option value="income"${ui.kind === 'income' ? ' selected' : ''}>Money in</option>
        <option value="expense"${ui.kind === 'expense' ? ' selected' : ''}>Money out</option>
        <option value="saving"${ui.kind === 'saving' ? ' selected' : ''}>To savings</option>
      </select>
      <select id="f-cat-filter" aria-label="Filter by category">
        <option value="">All categories</option>${catOptions}
      </select>
    </div>
    ${list.length === 0 ? '<p class="muted">Nothing matches those filters. Clear the search or pick another month.</p>' : `
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list.map(txnRow).join('')}</tbody>
      <tfoot><tr><td colspan="3">Money in this month</td>${moneyCell(totals.income, 'income')}</tr>
      <tr><td colspan="3">Money out (day-to-day)</td>${moneyCell(totals.spend, 'expense')}</tr>
      <tr><td colspan="3">Moved to savings</td>${moneyCell(totals.saving)}</tr></tfoot>
    </table>`}
  </section>`;
}

export function renderCategories(state, month) {
  const byCat = spendByCategory(state.transactions, month);
  const spent = new Map(byCat.map((c) => [c.cat, c.cents]));
  const rows = CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
    const used = spent.get(c.id) || 0;
    const planned = state.budgets[c.id] || 0;
    const remaining = planned - used;
    return { ...c, used, planned, remaining };
  });
  const totalPlanned = rows.reduce((s, r) => s + r.planned, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);

  return `
  <section class="page-head">
    <h1>Category budgets</h1>
    <p class="lede">Planned ${fmtCents(totalPlanned)} across day-to-day categories in ${esc(monthLabel(month))}; spent ${fmtCents(totalUsed)} so far. Change any plan below and it holds for this month.</p>
  </section>
  <section class="panel">
    ${rows.map((r) => `
    <div class="budget-row">
      <div class="budget-name"><span class="swatch" style="background:${r.color}"></span><strong>${esc(r.label)}</strong>
        <span class="muted">${r.remaining >= 0 ? `${fmtCents(r.remaining)} left` : `${fmtCents(-r.remaining)} over plan`}</span>
      </div>
      ${meter(`${fmtCents(r.used)} of ${fmtCents(r.planned)}`, r.planned ? r.used / r.planned : 0, r.planned ? `${Math.round((r.used / r.planned) * 100)}%` : 'no plan', r.color)}
      <form class="budget-form" data-cat="${esc(r.id)}">
        <label>Monthly plan $<input type="number" min="0" step="1" name="plan" value="${(r.planned / 100).toFixed(0)}" aria-label="Monthly plan for ${esc(r.label)}"></label>
        <button class="btn small" type="submit">Save plan</button>
      </form>
    </div>`).join('')}
  </section>`;
}

export function renderGoals(state) {
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three things the household is setting money aside for. Add to a goal when money is free, and watch the bar move.</p>
  </section>
  <section class="goals-grid">
    ${state.goals.map((g) => `
    <article class="panel goal">
      <h2>${esc(g.name)}</h2>
      <p class="muted">${esc(g.note || '')}</p>
      ${meter(`${fmtCents(g.saved)} saved of ${fmtCents(g.target)}`, g.saved / g.target, `${Math.round((g.saved / g.target) * 100)}%`, '#b98a1f')}
      <p class="goal-left">${fmtCents(g.target - g.saved)} still to go.</p>
      <form class="goal-form" data-goal="${esc(g.id)}">
        <label>Add $<input type="number" min="1" step="1" name="amount" value="50" aria-label="Amount to add to ${esc(g.name)}"></label>
        <button class="btn small" type="submit">Add to goal</button>
      </form>
    </article>`).join('')}
    <article class="panel goal new-goal">
      <h2>Start a new goal</h2>
      <form id="goal-form" class="stacked">
        <div class="field"><label for="g-name">Goal name</label><input id="g-name" name="name" type="text" required maxlength="60" placeholder="New roof fund"></div>
        <div class="field"><label for="g-target">Target ($)</label><input id="g-target" name="target" type="number" min="1" step="1" required placeholder="5000"></div>
        <div class="field"><label for="g-note">Why it matters</label><input id="g-note" name="note" type="text" maxlength="120" placeholder="So the winter stays dry"></div>
        <button class="btn" type="submit">Create goal</button>
      </form>
      <p class="form-note" id="goal-note" role="status"></p>
    </article>
  </section>`;
}

export function renderReports(state, month) {
  const series = monthlySeries(state.transactions, month, 6);
  const byCat = spendByCategory(state.transactions, month);
  const biggest = largestExpenses(state.transactions, month, 5);
  const totals = totalsForMonth(state.transactions, month);
  // November is counted to the 28th, the day this household's books were opened.
  const daysCounted = month === '2026-11' ? 28 : 30;
  const daily = totals.spend / daysCounted;

  return `
  <section class="page-head">
    <h1>Reports</h1>
    <p class="lede">Six months of money in against money out, and the detail behind ${esc(monthLabel(month))}.</p>
  </section>
  <section class="panel">
    <h2>Income against spending, last six months</h2>
    ${pairedBars(series)}
    <p class="legend-line"><span class="swatch" style="background:#0e6b57"></span> Money in <span class="swatch" style="background:#b3402e"></span> Money out</p>
    <table class="ledger compact">
      <thead><tr><th>Month</th><th class="num">Money in</th><th class="num">Money out</th><th class="num">Left</th></tr></thead>
      <tbody>${series.map((s) => `<tr><td>${esc(monthLabel(s.key))}</td>${moneyCell(s.income, 'income')}${moneyCell(s.spend, 'expense')}${moneyCell(s.left)}</tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="grid-two">
    <div class="panel">
      <h2>Biggest costs in ${esc(monthLabel(month))}</h2>
      <ol class="ranked">
        ${biggest.map((t) => `<li><span>${esc(t.note)}</span><b>${fmtCents(t.cents)}</b><span class="muted">${esc(t.date)}</span></li>`).join('')}
      </ol>
    </div>
    <div class="panel">
      <h2>Month in numbers</h2>
      <dl class="facts">
        <div><dt>Average spent a day</dt><dd>${fmtCents(Math.round(daily))}</dd></div>
        <div><dt>Transactions recorded</dt><dd>${totals.count}</dd></div>
        <div><dt>Biggest category</dt><dd>${byCat.length ? `${esc(byCat[0].label)} — ${fmtCents(byCat[0].cents)}` : 'None yet'}</dd></div>
        <div><dt>Moved to savings</dt><dd>${fmtCents(totals.saving)}</dd></div>
        <div><dt>Left to spend</dt><dd>${fmtSigned(totals.left)}</dd></div>
      </dl>
    </div>
  </section>`;
}

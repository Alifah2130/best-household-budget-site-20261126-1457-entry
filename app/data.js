// HearthLedger data layer: the household's money, kept as plain records.
// Amounts are integer cents so sums never drift. A transaction carries a
// category; the category decides whether money came in, went out, or moved
// into savings. The store saves to localStorage when it exists and falls
// back to memory (which also makes this module testable under Node).

export const STORE_KEY = 'hearthledger.v1';
export const HOUSEHOLD_NAME = 'The Marlowe household';

export const CATEGORIES = [
  { id: 'salary', label: 'Salary', kind: 'income', color: '#0e6b57' },
  { id: 'freelance', label: 'Freelance', kind: 'income', color: '#3d8f7a' },
  { id: 'other-income', label: 'Other income', kind: 'income', color: '#7fb3a4' },
  { id: 'housing', label: 'Housing', kind: 'expense', color: '#1d4e5f' },
  { id: 'groceries', label: 'Groceries', kind: 'expense', color: '#4a7c59' },
  { id: 'utilities', label: 'Utilities', kind: 'expense', color: '#8a6d3b' },
  { id: 'transport', label: 'Transport', kind: 'expense', color: '#5b6abf' },
  { id: 'dining', label: 'Dining out', kind: 'expense', color: '#b3402e' },
  { id: 'health', label: 'Health', kind: 'expense', color: '#7a4a8a' },
  { id: 'kids', label: 'Kids', kind: 'expense', color: '#c98a1b' },
  { id: 'fun', label: 'Fun', kind: 'expense', color: '#2e7d8a' },
  { id: 'subscriptions', label: 'Subscriptions', kind: 'expense', color: '#6b7a8f' },
  { id: 'household', label: 'Household', kind: 'expense', color: '#8f6b4a' },
  { id: 'clothing', label: 'Clothing', kind: 'expense', color: '#a04a6b' },
  { id: 'savings', label: 'To savings', kind: 'saving', color: '#b98a1f' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function kindOf(categoryId) {
  const c = categoryById(categoryId);
  return c ? c.kind : 'expense';
}

// Monthly plan for November 2026, in cents. Housing is fixed; the rest is
// what the household aims to hold to.
export const DEFAULT_BUDGETS = {
  housing: 210000,
  groceries: 72000,
  utilities: 31000,
  transport: 26000,
  dining: 18000,
  health: 15000,
  kids: 22000,
  fun: 12000,
  subscriptions: 6800,
  household: 9000,
  clothing: 8000,
};

export function seedGoals() {
  return [
    { id: 'g-emergency', name: 'Emergency fund', target: 1000000, saved: 640000, note: 'Six months of essentials, for the unexpected.' },
    { id: 'g-holiday', name: 'Family holiday', target: 350000, saved: 115000, note: 'A week by the coast next summer.' },
    { id: 'g-car', name: 'Next car deposit', target: 800000, saved: 230000, note: 'Replace the old hatchback before it gives up.' },
  ];
}

// [date, note, category, cents] — three months of a real-feeling household.
const SEED_ROWS = [
  ['2026-09-01', 'September rent', 'housing', 210000],
  ['2026-09-02', 'Mara salary', 'salary', 485000],
  ['2026-09-02', 'Dev salary', 'salary', 262000],
  ['2026-09-03', 'Weekly shop — GreenMart', 'groceries', 18450],
  ['2026-09-05', 'Electricity + gas', 'utilities', 26800],
  ['2026-09-06', 'Bus passes x2', 'transport', 12400],
  ['2026-09-07', 'Weekly shop — GreenMart', 'groceries', 17200],
  ['2026-09-09', 'Kids swimming lessons', 'kids', 9600],
  ['2026-09-10', 'Pizza night', 'dining', 4200],
  ['2026-09-12', 'Pharmacy', 'health', 3850],
  ['2026-09-13', 'Weekly shop — GreenMart', 'groceries', 19800],
  ['2026-09-14', 'Cinema tickets', 'fun', 5400],
  ['2026-09-15', 'Freelance invoice — logo set', 'freelance', 42000],
  ['2026-09-16', 'Car fuel', 'transport', 6100],
  ['2026-09-18', 'Streaming + music', 'subscriptions', 3400],
  ['2026-09-20', 'Weekly shop — GreenMart', 'groceries', 17600],
  ['2026-09-21', 'School supplies', 'kids', 7400],
  ['2026-09-22', 'To savings', 'savings', 40000],
  ['2026-09-24', 'New kettle + bulbs', 'household', 5200],
  ['2026-09-26', 'Dinner with friends', 'dining', 6800],
  ['2026-09-28', 'Kids shoes', 'clothing', 8900],
  ['2026-10-01', 'October rent', 'housing', 210000],
  ['2026-10-02', 'Mara salary', 'salary', 485000],
  ['2026-10-02', 'Dev salary', 'salary', 262000],
  ['2026-10-03', 'Weekly shop — GreenMart', 'groceries', 19100],
  ['2026-10-05', 'Water + internet', 'utilities', 21400],
  ['2026-10-06', 'Bus passes x2', 'transport', 12400],
  ['2026-10-08', 'Kids football fees', 'kids', 11000],
  ['2026-10-10', 'Weekly shop — GreenMart', 'groceries', 20300],
  ['2026-10-11', 'Dentist check-up', 'health', 9200],
  ['2026-10-12', 'Takeaway Thai', 'dining', 3600],
  ['2026-10-14', 'Freelance invoice — menu design', 'freelance', 38500],
  ['2026-10-15', 'Car fuel', 'transport', 5800],
  ['2026-10-17', 'Weekly shop — GreenMart', 'groceries', 18700],
  ['2026-10-18', 'Streaming + music', 'subscriptions', 3400],
  ['2026-10-19', 'Board games night', 'fun', 4600],
  ['2026-10-21', 'To savings', 'savings', 45000],
  ['2026-10-23', 'Weekly shop — GreenMart', 'groceries', 17900],
  ['2026-10-24', 'Kids coats', 'clothing', 12400],
  ['2026-10-25', 'Birthday lunch', 'dining', 7400],
  ['2026-10-27', 'Cleaning supplies', 'household', 4100],
  ['2026-10-29', 'Flu jabs', 'health', 5600],
  ['2026-11-01', 'November rent', 'housing', 210000],
  ['2026-11-02', 'Mara salary', 'salary', 485000],
  ['2026-11-02', 'Dev salary', 'salary', 262000],
  ['2026-11-03', 'Weekly shop — GreenMart', 'groceries', 19200],
  ['2026-11-04', 'Electricity + gas', 'utilities', 27900],
  ['2026-11-05', 'Bus passes x2', 'transport', 12400],
  ['2026-11-06', 'Kids swimming lessons', 'kids', 9600],
  ['2026-11-08', 'Weekly shop — GreenMart', 'groceries', 18600],
  ['2026-11-09', 'Freelance invoice — poster series', 'freelance', 46000],
  ['2026-11-10', 'Takeaway Thai', 'dining', 3900],
  ['2026-11-12', 'Pharmacy', 'health', 4200],
  ['2026-11-14', 'Weekly shop — GreenMart', 'groceries', 20100],
  ['2026-11-15', 'Streaming + music', 'subscriptions', 3400],
  ['2026-11-16', 'Car fuel', 'transport', 5900],
  ['2026-11-17', 'To savings', 'savings', 45000],
  ['2026-11-18', 'Kids football fees', 'kids', 11000],
  ['2026-11-20', 'Weekly shop — GreenMart', 'groceries', 17800],
  ['2026-11-21', 'Dinner with friends', 'dining', 6100],
  ['2026-11-22', 'New winter boots', 'clothing', 9800],
  ['2026-11-24', 'Cleaning supplies', 'household', 4800],
  ['2026-11-26', 'Cinema tickets', 'fun', 5800],
  ['2026-11-27', 'Weekly shop — GreenMart', 'groceries', 16900],
];

export function seedTransactions() {
  return SEED_ROWS.map(([date, note, cat, cents], i) => ({
    id: `seed-${i + 1}`,
    date,
    note,
    cat,
    cents,
  }));
}

export function seedState() {
  return {
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: seedGoals(),
    seededAt: '2026-11-28',
  };
}

export function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function monthsBack(key, count) {
  const out = [];
  for (let i = count - 1; i >= 0; i--) out.push(shiftMonth(key, -i));
  return out;
}

export function txnsForMonth(txns, key) {
  return txns.filter((t) => monthKeyOf(t.date) === key);
}

export function totalsForMonth(txns, key) {
  const list = txnsForMonth(txns, key);
  let income = 0;
  let spend = 0;
  let saving = 0;
  for (const t of list) {
    const kind = kindOf(t.cat);
    if (kind === 'income') income += t.cents;
    else if (kind === 'saving') saving += t.cents;
    else spend += t.cents;
  }
  return { income, spend, saving, left: income - spend - saving, count: list.length };
}

export function spendByCategory(txns, key) {
  const out = new Map();
  for (const t of txnsForMonth(txns, key)) {
    if (kindOf(t.cat) !== 'expense') continue;
    out.set(t.cat, (out.get(t.cat) || 0) + t.cents);
  }
  return [...out.entries()]
    .map(([cat, cents]) => ({ cat, cents, ...(categoryById(cat) || {}) }))
    .sort((a, b) => b.cents - a.cents);
}

export function monthlySeries(txns, key, count) {
  return monthsBack(key, count).map((k) => ({
    key: k,
    label: monthLabel(k).split(' ')[0].slice(0, 3),
    ...totalsForMonth(txns, k),
  }));
}

export function largestExpenses(txns, key, n = 5) {
  return txnsForMonth(txns, key)
    .filter((t) => kindOf(t.cat) === 'expense')
    .sort((a, b) => b.cents - a.cents)
    .slice(0, n);
}

export function fmtCents(cents) {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });
}

export function fmtSigned(cents) {
  return (cents < 0 ? '−' : '') + fmtCents(Math.abs(cents));
}

let memoryState = null;

function readStorage(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(storage, state) {
  if (!storage) return;
  try {
    storage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the in-memory copy still works for the visit.
  }
}

export function createStore(storage) {
  let state = readStorage(storage);
  if (!state || !Array.isArray(state.transactions)) {
    state = seedState();
    writeStorage(storage, state);
  }
  if (!storage) memoryState = state;
  return {
    get() {
      return state;
    },
    save() {
      writeStorage(storage, state);
      if (!storage) memoryState = state;
    },
    reset() {
      state = seedState();
      this.save();
      return state;
    },
  };
}

export function nextId(state) {
  let n = state.transactions.length + 1;
  while (state.transactions.some((t) => t.id === `u-${n}`)) n++;
  return `u-${n}`;
}

export function addTransaction(store, { date, note, cat, cents }) {
  const state = store.get();
  const txn = { id: nextId(state), date, note: note.trim(), cat, cents: Math.round(cents) };
  state.transactions.push(txn);
  store.save();
  return txn;
}

export function updateTransaction(store, id, patch) {
  const state = store.get();
  const txn = state.transactions.find((t) => t.id === id);
  if (!txn) return null;
  Object.assign(txn, patch);
  store.save();
  return txn;
}

export function deleteTransaction(store, id) {
  const state = store.get();
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  store.save();
  return state.transactions.length < before;
}

export function setBudget(store, catId, cents) {
  const state = store.get();
  state.budgets[catId] = Math.max(0, Math.round(cents));
  store.save();
}

export function addToGoal(store, goalId, cents) {
  const state = store.get();
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, goal.saved + Math.round(cents));
  store.save();
  return goal;
}

export function addGoal(store, { name, target, note }) {
  const state = store.get();
  const goal = {
    id: `g-${Date.now().toString(36)}`,
    name: name.trim(),
    target: Math.round(target),
    saved: 0,
    note: (note || '').trim(),
  };
  state.goals.push(goal);
  store.save();
  return goal;
}

# HearthLedger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Alifah2130/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Alifah2130/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthLedger is a working household budget site, built for the [make.fun best-household-budget-site-20261126-1457 bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **November 2026 dashboard** — income, spending, and savings at a glance, with a month summary and balance overview.
- **Transactions** — add, edit, and delete income and expenses, with search and category filters so any entry is easy to find.
- **Category budgets** — editable monthly budgets per category, with spending tracked against each limit.
- **Savings goals** — set a target, watch progress, and see how far each goal has come.
- **Six-month reports** — spending and income trends over the last six months, drawn as hand-rolled SVG charts (no chart library, no external assets).
- **Persistence** — everything is saved in localStorage, so the budget survives a reload and stays private to the browser.

## Run it

Serve the site statically and open it in a browser:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. No build step, no dependencies, no network calls at runtime.

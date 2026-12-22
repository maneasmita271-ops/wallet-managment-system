import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMonthlyExpenseTotals, getBudgetUsage } from './monthlyBudgetCalculations.js';

test('monthly expense totals use transaction dates and exclude income', () => {
  const transactions = [
    { type: 'Expense', date: '2026-03-15T12:00:00.000Z', year: 2020, month: 'January', category: 'Car', sum: 25.5 },
    { type: 'Income', date: '2026-03-16T12:00:00.000Z', category: 'Income', sum: 300 },
    { type: 'Expense', date: '2026-04-01T12:00:00.000Z', category: 'Car', sum: 40 },
    { type: 'Expense', date: 'not-a-date', category: 'Car', sum: 99 },
  ];

  assert.deepEqual(calculateMonthlyExpenseTotals(transactions, 2026, 3), {
    totalExpensesCents: 2550,
    categoryTotalsCents: { Car: 2550 },
  });
});

test('months with no expenses return zero totals', () => {
  assert.deepEqual(calculateMonthlyExpenseTotals([], 2026, 3), {
    totalExpensesCents: 0,
    categoryTotalsCents: {},
  });
});

test('budget usage distinguishes normal, 80 percent warning, and exceeded budgets', () => {
  assert.equal(getBudgetUsage(7999, 100).status, 'within');
  assert.equal(getBudgetUsage(8000, 100).status, 'warning');
  assert.equal(getBudgetUsage(10001, 100).status, 'exceeded');
  assert.equal(getBudgetUsage(8000, 100).remainingCents, 2000);
});

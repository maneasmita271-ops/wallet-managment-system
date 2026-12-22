import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import MonthlyBudget from './monthly-budget.schema.js';

test('monthly budget schema accepts an overall and expense-category budget', () => {
  const budget = new MonthlyBudget({
    owner: new mongoose.Types.ObjectId(),
    year: 2026,
    month: 12,
    overallAmount: 1200,
    categoryBudgets: [{ category: 'Main expenses', amount: 350 }],
  });

  assert.equal(budget.validateSync(), undefined);
});

test('monthly budget schema rejects income as a budget category', () => {
  const budget = new MonthlyBudget({
    owner: new mongoose.Types.ObjectId(),
    year: 2026,
    month: 12,
    categoryBudgets: [{ category: 'Income', amount: 350 }],
  });

  assert.ok(budget.validateSync().errors['categoryBudgets.0.category']);
});

test('monthly budget schema requires an owner and valid month', () => {
  const budget = new MonthlyBudget({ year: 2026, month: 13 });
  const validationError = budget.validateSync();

  assert.ok(validationError.errors.owner);
  assert.ok(validationError.errors.month);
});

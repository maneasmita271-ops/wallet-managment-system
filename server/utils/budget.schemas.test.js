import test from 'node:test';
import assert from 'node:assert/strict';
import {
  budgetAmountBodySchema,
  budgetCategoryParamsSchema,
  budgetPeriodParamsSchema,
} from './budget.schemas.js';

test('budget period accepts a valid numeric month and year', () => {
  assert.deepEqual(budgetPeriodParamsSchema.validate({ year: '2026', month: '12' }).value, {
    year: 2026,
    month: 12,
  });
});

test('budget period rejects invalid months and years', () => {
  assert.equal(budgetPeriodParamsSchema.validate({ year: '2026', month: '13' }).error != null, true);
  assert.equal(budgetPeriodParamsSchema.validate({ year: '20x6', month: '2' }).error != null, true);
});

test('budget amounts must be positive and cannot include client-controlled owner fields', () => {
  assert.equal(budgetAmountBodySchema.validate({ amount: 0 }).error != null, true);
  assert.equal(budgetAmountBodySchema.validate({ amount: 20, owner: 'another-user' }).error != null, true);
});

test('only expense categories can have category budgets', () => {
  assert.equal(budgetCategoryParamsSchema.validate('Main expenses').error, undefined);
  assert.equal(budgetCategoryParamsSchema.validate('Income').error != null, true);
});

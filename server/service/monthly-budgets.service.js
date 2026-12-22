import MonthlyBudget from './schema/monthly-budget.schema.js';

const ensureMonthlyBudget = async (owner, year, month) =>
  MonthlyBudget.findOneAndUpdate(
    { owner, year, month },
    { $setOnInsert: { owner, year, month, categoryBudgets: [] } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

export const getOwnerMonthlyBudget = async (owner, year, month) => {
  const budget = await MonthlyBudget.findOne({ owner, year, month }).lean();
  return {
    overallAmount: budget?.overallAmount ?? null,
    categoryBudgets: budget?.categoryBudgets ?? [],
  };
};

export const setOwnerOverallBudget = async (owner, year, month, amount) => {
  const budget = await ensureMonthlyBudget(owner, year, month);
  budget.overallAmount = amount;
  return budget.save();
};

export const deleteOwnerOverallBudget = async (owner, year, month) =>
  MonthlyBudget.findOneAndUpdate(
    { owner, year, month, overallAmount: { $exists: true } },
    { $unset: { overallAmount: 1 } },
    { new: true, runValidators: true },
  );

export const setOwnerCategoryBudget = async (owner, year, month, category, amount) => {
  const budget = await ensureMonthlyBudget(owner, year, month);
  const existingBudget = await MonthlyBudget.findOneAndUpdate(
    { owner, year, month, 'categoryBudgets.category': category },
    { $set: { 'categoryBudgets.$.amount': amount } },
    { new: true, runValidators: true },
  );

  if (existingBudget) return existingBudget;

  const addedBudget = await MonthlyBudget.findOneAndUpdate(
    {
      owner,
      year,
      month,
      'categoryBudgets.category': { $ne: category },
    },
    { $push: { categoryBudgets: { category, amount } } },
    { new: true, runValidators: true },
  );

  if (addedBudget) return addedBudget;

  const latestBudget = await MonthlyBudget.findOneAndUpdate(
    { owner, year, month, 'categoryBudgets.category': category },
    { $set: { 'categoryBudgets.$.amount': amount } },
    { new: true, runValidators: true },
  );
  return latestBudget || budget;
};

export const deleteOwnerCategoryBudget = async (owner, year, month, category) =>
  MonthlyBudget.findOneAndUpdate(
    { owner, year, month, 'categoryBudgets.category': category },
    { $pull: { categoryBudgets: { category } } },
    { new: true, runValidators: true },
  );

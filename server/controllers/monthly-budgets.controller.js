import {
  deleteOwnerCategoryBudget,
  deleteOwnerOverallBudget,
  getOwnerMonthlyBudget,
  setOwnerCategoryBudget,
  setOwnerOverallBudget,
} from '../service/monthly-budgets.service.js';
import {
  budgetAmountBodySchema,
  budgetCategoryParamsSchema,
  budgetPeriodParamsSchema,
} from '../utils/budget.schemas.js';

const respondWithValidationError = (res, error) =>
  res.status(400).json({
    status: 'error',
    code: 400,
    message: error.message,
  });

const getValidatedPeriod = (req, res) => {
  const { value, error } = budgetPeriodParamsSchema.validate({
    year: req.params.year,
    month: req.params.month,
  });
  if (error) {
    respondWithValidationError(res, error);
    return null;
  }
  return value;
};

const getValidatedAmount = (req, res) => {
  const { value, error } = budgetAmountBodySchema.validate(req.body);
  if (error) {
    respondWithValidationError(res, error);
    return null;
  }
  return value.amount;
};

const getValidatedCategory = (req, res) => {
  const { value, error } = budgetCategoryParamsSchema.validate(req.params.category);
  if (error) {
    respondWithValidationError(res, error);
    return null;
  }
  return value;
};

const sendServerError = (res, error) => {
  console.error(error);
  return res.status(500).json({
    status: 'error',
    code: 500,
    message: 'Server error',
  });
};

export const getMonthlyBudget = async (req, res) => {
  const period = getValidatedPeriod(req, res);
  if (!period) return;

  try {
    const budget = await getOwnerMonthlyBudget(req.user.id, period.year, period.month);
    return res.json({ status: 'success', code: 200, budget });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const putOverallBudget = async (req, res) => {
  const period = getValidatedPeriod(req, res);
  if (!period) return;
  const amount = getValidatedAmount(req, res);
  if (amount === null) return;

  try {
    await setOwnerOverallBudget(req.user.id, period.year, period.month, amount);
    const budget = await getOwnerMonthlyBudget(req.user.id, period.year, period.month);
    return res.json({ status: 'success', code: 200, budget });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const deleteOverallBudget = async (req, res) => {
  const period = getValidatedPeriod(req, res);
  if (!period) return;

  try {
    const deletedBudget = await deleteOwnerOverallBudget(
      req.user.id,
      period.year,
      period.month,
    );
    if (!deletedBudget) {
      return res.status(404).json({
        status: 'error',
        code: 404,
        message: 'Overall budget not found',
      });
    }
    const budget = await getOwnerMonthlyBudget(req.user.id, period.year, period.month);
    return res.json({ status: 'success', code: 200, budget });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const putCategoryBudget = async (req, res) => {
  const period = getValidatedPeriod(req, res);
  if (!period) return;
  const category = getValidatedCategory(req, res);
  if (!category) return;
  const amount = getValidatedAmount(req, res);
  if (amount === null) return;

  try {
    await setOwnerCategoryBudget(req.user.id, period.year, period.month, category, amount);
    const budget = await getOwnerMonthlyBudget(req.user.id, period.year, period.month);
    return res.json({ status: 'success', code: 200, budget });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const deleteCategoryBudget = async (req, res) => {
  const period = getValidatedPeriod(req, res);
  if (!period) return;
  const category = getValidatedCategory(req, res);
  if (!category) return;

  try {
    const updatedBudget = await deleteOwnerCategoryBudget(
      req.user.id,
      period.year,
      period.month,
      category,
    );
    if (!updatedBudget) {
      return res.status(404).json({
        status: 'error',
        code: 404,
        message: 'Category budget not found',
      });
    }
    const budget = await getOwnerMonthlyBudget(req.user.id, period.year, period.month);
    return res.json({ status: 'success', code: 200, budget });
  } catch (error) {
    return sendServerError(res, error);
  }
};

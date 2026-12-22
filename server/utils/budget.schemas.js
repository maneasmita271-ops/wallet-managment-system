import Joi from 'joi';
import { EXPENSE_CATEGORIES } from './transaction.constants.js';

export const budgetPeriodParamsSchema = Joi.object({
  year: Joi.number().integer().min(1900).max(9999).required(),
  month: Joi.number().integer().min(1).max(12).required(),
}).required();

export const budgetAmountBodySchema = Joi.object({
  amount: Joi.number().positive().max(999999999).precision(2).required(),
}).required();

export const budgetCategoryParamsSchema = Joi.string()
  .valid(...EXPENSE_CATEGORIES)
  .required();

import Joi from 'joi';
import { TRANSACTION_CATEGORIES, TRANSACTION_MONTHS } from './transaction.constants.js';

export const userRegisterReqBodySchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
  password: Joi.string().min(6).max(12).required(),
  firstName: Joi.string().min(1).max(12).required(),
});

export const userLoginReqBodySchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
  password: Joi.string().min(6).max(12).required(),
});

export const userEmailReqBodySchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
});

export const transactionBodySchema = Joi.object({
  date: Joi.string().required(),
  year: Joi.string().required(),
  month: Joi.string().valid(...TRANSACTION_MONTHS).required(),
  type: Joi.string().valid('Income', 'Expense').required(),
  category: Joi.string().valid(...TRANSACTION_CATEGORIES).required(),
  comment: Joi.string(),
  sum: Joi.number().required(),
});

export const transactionDateBodySchema = Joi.object({
  year: Joi.string().required(),
  month: Joi.string().valid(...TRANSACTION_MONTHS).required(),
});

export const transactionCategoryBodySchema = Joi.string()
  .valid(...TRANSACTION_CATEGORIES)
  .required();

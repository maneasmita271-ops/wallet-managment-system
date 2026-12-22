import { Router } from 'express';
import {
  deleteCategoryBudget,
  deleteOverallBudget,
  getMonthlyBudget,
  putCategoryBudget,
  putOverallBudget,
} from '../controllers/monthly-budgets.controller.js';
import auth from '../utils/user.auth.js';

const monthlyBudgetsRouter = Router();

monthlyBudgetsRouter.get('/:year/:month', auth, getMonthlyBudget);
monthlyBudgetsRouter.put('/:year/:month/overall', auth, putOverallBudget);
monthlyBudgetsRouter.delete('/:year/:month/overall', auth, deleteOverallBudget);
monthlyBudgetsRouter.put('/:year/:month/categories/:category', auth, putCategoryBudget);
monthlyBudgetsRouter.delete('/:year/:month/categories/:category', auth, deleteCategoryBudget);

export default monthlyBudgetsRouter;

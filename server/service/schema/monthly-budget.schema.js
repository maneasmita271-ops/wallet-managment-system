import mongoose from 'mongoose';
import { EXPENSE_CATEGORIES } from '../../utils/transaction.constants.js';

const Schema = mongoose.Schema;

const categoryBudgetSchema = new Schema(
  {
    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      required: [true, 'Category is required'],
    },
    amount: {
      type: Number,
      min: [0.01, 'Budget amount must be greater than zero'],
      required: [true, 'Budget amount is required'],
    },
  },
  { _id: false },
);

const monthlyBudgetSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: [true, 'Owner is required'],
    },
    year: {
      type: Number,
      min: 1900,
      max: 9999,
      required: [true, 'Year is required'],
    },
    month: {
      type: Number,
      min: 1,
      max: 12,
      required: [true, 'Month is required'],
    },
    overallAmount: {
      type: Number,
      min: [0.01, 'Budget amount must be greater than zero'],
    },
    categoryBudgets: {
      type: [categoryBudgetSchema],
      default: [],
    },
  },
  { versionKey: false, timestamps: true },
);

monthlyBudgetSchema.index({ owner: 1, year: 1, month: 1 }, { unique: true });

const MonthlyBudget = mongoose.model('monthlyBudget', monthlyBudgetSchema);

export default MonthlyBudget;

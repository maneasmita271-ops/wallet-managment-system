import { createSlice } from '@reduxjs/toolkit';
import { logIn, logOut } from '../auth/auth.operations.js';
import {
  deleteCategoryBudget,
  deleteOverallBudget,
  fetchMonthlyBudget,
  setCategoryBudget,
  setOverallBudget,
} from './budgets.operations.js';

const emptyBudget = () => ({ overallAmount: null, categoryBudgets: [] });
const getPeriodKey = ({ year, month }) => `${year}-${month}`;

const initialState = {
  budget: emptyBudget(),
  activePeriodKey: null,
  loadRequestId: null,
  activeMutationIds: [],
  isLoading: false,
  isSaving: false,
  error: null,
  isLoadError: false,
};

const removeMutationRequest = (state, action) => {
  const index = state.activeMutationIds.indexOf(action.meta.requestId);
  if (index === -1) return false;
  state.activeMutationIds.splice(index, 1);
  state.isSaving = state.activeMutationIds.length > 0;
  return true;
};

const clearBudgetState = state => {
  state.budget = emptyBudget();
  state.activePeriodKey = null;
  state.loadRequestId = null;
  state.activeMutationIds = [];
  state.isLoading = false;
  state.isSaving = false;
  state.error = null;
  state.isLoadError = false;
};

const isBudgetMutation = action =>
  [
    setOverallBudget.pending,
    deleteOverallBudget.pending,
    setCategoryBudget.pending,
    deleteCategoryBudget.pending,
  ].some(matcher => matcher.match(action));

const handleMutationPending = (state, action) => {
  state.activeMutationIds.push(action.meta.requestId);
  state.isSaving = true;
  state.error = null;
  state.isLoadError = false;
};

const handleMutationRejected = (state, action) => {
  if (!removeMutationRequest(state, action)) return;
  state.error = action.payload || action.error.message;
  state.isLoadError = false;
};

const handleMutationFulfilled = (state, action) => {
  if (!removeMutationRequest(state, action)) return;
  if (state.activePeriodKey === getPeriodKey(action.payload)) {
    state.budget = action.payload.budget;
  }
  state.error = null;
  state.isLoadError = false;
};

const budgetsSlice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(logIn.fulfilled, clearBudgetState)
      .addCase(logOut.fulfilled, clearBudgetState)
      .addCase(fetchMonthlyBudget.pending, (state, action) => {
        state.activePeriodKey = getPeriodKey(action.meta.arg);
        state.loadRequestId = action.meta.requestId;
        state.budget = emptyBudget();
        state.isLoading = true;
        state.error = null;
        state.isLoadError = false;
      })
      .addCase(fetchMonthlyBudget.fulfilled, (state, action) => {
        if (state.loadRequestId !== action.meta.requestId) return;
        state.budget = action.payload;
        state.isLoading = false;
        state.loadRequestId = null;
        state.error = null;
        state.isLoadError = false;
      })
      .addCase(fetchMonthlyBudget.rejected, (state, action) => {
        if (state.loadRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.loadRequestId = null;
        state.error = action.payload || action.error.message;
        state.isLoadError = true;
      })
      .addMatcher(isBudgetMutation, handleMutationPending)
      .addMatcher(
        action =>
          [
            setOverallBudget.rejected,
            deleteOverallBudget.rejected,
            setCategoryBudget.rejected,
            deleteCategoryBudget.rejected,
          ].some(matcher => matcher.match(action)),
        handleMutationRejected,
      )
      .addMatcher(
        action =>
          [
            setOverallBudget.fulfilled,
            deleteOverallBudget.fulfilled,
            setCategoryBudget.fulfilled,
            deleteCategoryBudget.fulfilled,
          ].some(matcher => matcher.match(action)),
        handleMutationFulfilled,
      );
  },
});

export const budgetsReducer = budgetsSlice.reducer;

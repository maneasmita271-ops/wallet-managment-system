import { createSlice } from '@reduxjs/toolkit';
import {
  fetchTransactions,
  addTransaction,
  deleteTransactionById,
  updateTransactionById,
  fetchTransactionsByCategory,
  fetchTransactionsByYearAndMonth,
} from './transactions.operations.js';
import { logIn, logOut } from '../auth/auth.operations.js';

const initState = {
  transactions: [],
  transactionsFilteredByCategory: [],
  transactionsFilteredByYearAndMonth: [],
  categories: [
    'Main expenses',
    'Products',
    'Car',
    'Self care',
    'Child care',
    'Household products',
    'Education',
    'Leisure',
    'Entertainment',
    'Other expenses',
  ],
  selectedFilterCategory: 'All',
  selectedId: '',
  selectedFilterYear: new Date().getFullYear(),
  selectedFilterMonth: new Date().toLocaleString('en-us', { month: 'long' }),
  incomesSum: 0,
  expansesSum: 0,
  balance: 0,
  userCurrency: '₴',
  isLoading: false,
  error: null,
  activeRequestIds: [],
  hasLoaded: false,
};

const handlePending = (state, action) => {
  state.isLoading = true;
  state.error = null;
  state.activeRequestIds.push(action.meta.requestId);
};

const completeRequest = (state, action) => {
  const requestIndex = state.activeRequestIds.indexOf(action.meta.requestId);
  if (requestIndex === -1) return false;
  state.activeRequestIds.splice(requestIndex, 1);
  state.isLoading = state.activeRequestIds.length > 0;
  return true;
};

const handleRejected = (state, action) => {
  if (!completeRequest(state, action)) return;
  state.error = action.payload || action.error.message;
};

const clearAccountTransactions = state => {
  state.transactions = [];
  state.transactionsFilteredByCategory = [];
  state.transactionsFilteredByYearAndMonth = [];
  state.incomesSum = 0;
  state.expansesSum = 0;
  state.balance = 0;
  state.activeRequestIds = [];
  state.isLoading = false;
  state.error = null;
  state.hasLoaded = false;
};

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: initState,
  reducers: {
    updateSelectedId: (state, action) => {
      state.selectedId = action.payload;
    },
    updateSelectedCategory: (state, action) => {
      state.selectedFilterCategory = state.payload;
    },
    updateIncomesSum: (state, action) => {
      state.incomesSum = action.payload;
    },
    updateExpensesSum: (state, action) => {
      state.expansesSum = action.payload;
    },
    updateBalance: (state, action) => {
      state.balance = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTransactions.pending, (state, action) => {
        handlePending(state, action);
        state.transactions = [];
        state.hasLoaded = false;
      })
      .addCase(logIn.fulfilled, clearAccountTransactions)
      .addCase(logOut.fulfilled, clearAccountTransactions)
      .addCase(addTransaction.pending, handlePending)
      .addCase(deleteTransactionById.pending, handlePending)
      .addCase(updateTransactionById.pending, handlePending)
      .addCase(fetchTransactionsByCategory.pending, handlePending)
      .addCase(fetchTransactionsByYearAndMonth.pending, handlePending)
      .addCase(fetchTransactions.rejected, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = action.payload || action.error.message;
        state.hasLoaded = false;
      })
      .addCase(addTransaction.rejected, handleRejected)
      .addCase(deleteTransactionById.rejected, handleRejected)
      .addCase(updateTransactionById.rejected, handleRejected)
      .addCase(fetchTransactionsByCategory.rejected, handleRejected)
      .addCase(fetchTransactionsByYearAndMonth.rejected, handleRejected)
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        state.transactions = action.payload.transactions;
        state.hasLoaded = true;
      })

      .addCase(addTransaction.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        state.transactions.push(action.payload.transaction);
      })
      .addCase(deleteTransactionById.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        const filteredTransactions = [...state.transactions].filter(
          transaction => transaction._id !== action.payload.transaction.id,
        );
        state.transactions = filteredTransactions;
      })
      .addCase(updateTransactionById.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        const updatedTransactions = state.transactions.map(transaction =>
          transaction._id === action.payload.transaction._id
            ? action.payload.transaction
            : transaction,
        );
        state.transactions = updatedTransactions;
      })
      .addCase(fetchTransactionsByCategory.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        state.transactionsFilteredByCategory = action.payload.transactions;
      })
      .addCase(fetchTransactionsByYearAndMonth.fulfilled, (state, action) => {
        if (!completeRequest(state, action)) return;
        state.error = null;
        state.transactionsFilteredByYearAndMonth = action.payload.transactions;
      });
  },
});

export const transactionsReducer = transactionsSlice.reducer;
export const {
  updateSelectedId,
  updateSelectedCategory,
  updateIncomesSum,
  updateExpensesSum,
  updateBalance,
} = transactionsSlice.actions;

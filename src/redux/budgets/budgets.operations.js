import axios from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

const backendBaseUrl = `${import.meta.env.VITE_BACKEND_SERVER_URL}`;

axios.defaults.baseURL = backendBaseUrl;

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchMonthlyBudget = createAsyncThunk(
  'budgets/fetchMonthly',
  async ({ year, month }, thunkAPI) => {
    try {
      const response = await axios.get(`/budgets/${year}/${month}`);
      return response.data.budget;
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Unable to load monthly budget'));
    }
  },
);

export const setOverallBudget = createAsyncThunk(
  'budgets/setOverall',
  async ({ year, month, amount }, thunkAPI) => {
    try {
      const response = await axios.put(`/budgets/${year}/${month}/overall`, { amount });
      return { year, month, budget: response.data.budget };
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Unable to save overall budget'));
    }
  },
);

export const deleteOverallBudget = createAsyncThunk(
  'budgets/deleteOverall',
  async ({ year, month }, thunkAPI) => {
    try {
      const response = await axios.delete(`/budgets/${year}/${month}/overall`);
      return { year, month, budget: response.data.budget };
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Unable to delete overall budget'));
    }
  },
);

export const setCategoryBudget = createAsyncThunk(
  'budgets/setCategory',
  async ({ year, month, category, amount }, thunkAPI) => {
    try {
      const encodedCategory = encodeURIComponent(category);
      const response = await axios.put(
        `/budgets/${year}/${month}/categories/${encodedCategory}`,
        { amount },
      );
      return { year, month, budget: response.data.budget };
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Unable to save category budget'));
    }
  },
);

export const deleteCategoryBudget = createAsyncThunk(
  'budgets/deleteCategory',
  async ({ year, month, category }, thunkAPI) => {
    try {
      const encodedCategory = encodeURIComponent(category);
      const response = await axios.delete(
        `/budgets/${year}/${month}/categories/${encodedCategory}`,
      );
      return { year, month, budget: response.data.budget };
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Unable to delete category budget'));
    }
  },
);

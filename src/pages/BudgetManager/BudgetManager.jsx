import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
} from '@mui/material';
import {
  selectMonthlyBudget,
  selectMonthlyBudgetError,
  selectMonthlyBudgetIsLoadError,
  selectMonthlyBudgetIsLoading,
  selectMonthlyBudgetIsSaving,
  selectTransactions,
  selectTransactionsCategories,
  selectTransactionsError,
  selectTransactionsHasLoaded,
} from '../../redux/selectors.js';
import {
  deleteCategoryBudget,
  deleteOverallBudget,
  fetchMonthlyBudget,
  setCategoryBudget,
  setOverallBudget,
} from '../../redux/budgets/budgets.operations.js';
import { fetchTransactions } from '../../redux/transactions/transactions.operations.js';
import formatMoney from '../../utils/formatMoney.js';
import {
  calculateMonthlyExpenseTotals,
  getBudgetUsage,
} from '../../utils/monthlyBudgetCalculations.js';
import ElementsLoader from '../../components/ElementsLoader/ElementsLoader.jsx';
import css from './BudgetManager.module.css';

const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1).toLocaleString('en-US', { month: 'long' }),
);

const displayAmount = cents => `₹${formatMoney(cents / 100)}`;
const currentYear = new Date().getFullYear();

const BudgetAlert = ({ usage, label }) => {
  if (usage.status === 'within' || usage.status === 'unset') return null;

  const exceeded = usage.status === 'exceeded';
  return (
    <Alert
      className={css.budgetAlert}
      severity={exceeded ? 'error' : 'warning'}
      role="status"
    >
      {exceeded
        ? `${label} exceeded by ${displayAmount(Math.abs(usage.remainingCents))}.`
        : `${label} has reached ${Math.round(usage.percent)}% of its limit.`}
    </Alert>
  );
};

const BudgetProgress = ({ usage, label }) => (
  <div className={css.progressArea}>
    <div className={css.progressMeta}>
      <span>{label}</span>
      <strong>{Math.round(usage.percent)}% used</strong>
    </div>
    <LinearProgress
      className={`${css.progressBar} ${
        usage.status === 'exceeded'
          ? css.progressExceeded
          : usage.status === 'warning'
            ? css.progressWarning
            : ''
      }`}
      variant="determinate"
      value={Math.min(100, usage.percent)}
      aria-label={`${label}: ${Math.round(usage.percent)} percent used`}
    />
  </div>
);

const BudgetManager = () => {
  const dispatch = useDispatch();
  const transactions = useSelector(selectTransactions);
  const budget = useSelector(selectMonthlyBudget);
  const isLoading = useSelector(selectMonthlyBudgetIsLoading);
  const isSaving = useSelector(selectMonthlyBudgetIsSaving);
  const error = useSelector(selectMonthlyBudgetError);
  const isLoadError = useSelector(selectMonthlyBudgetIsLoadError);
  const expenseCategories = useSelector(selectTransactionsCategories);
  const transactionError = useSelector(selectTransactionsError);
  const transactionsLoaded = useSelector(selectTransactionsHasLoaded);
  const [selectedPeriod, setSelectedPeriod] = useState({
    year: currentYear,
    month: new Date().getMonth() + 1,
  });
  const [overallInput, setOverallInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [categoryInputs, setCategoryInputs] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchMonthlyBudget(selectedPeriod));
  }, [dispatch, selectedPeriod]);

  useEffect(() => {
    setOverallInput(budget.overallAmount ?? '');
    setCategoryInputs(
      Object.fromEntries(
        (budget.categoryBudgets || []).map(item => [item.category, String(item.amount)]),
      ),
    );
  }, [budget]);

  const years = useMemo(() => {
    const yearSet = new Set();
    for (let year = currentYear - 3; year <= currentYear + 3; year += 1) {
      yearSet.add(year);
    }
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      if (!Number.isNaN(date.getTime())) yearSet.add(date.getFullYear());
    });
    return [...yearSet].sort((a, b) => b - a);
  }, [transactions]);

  const expenseTotals = useMemo(
    () => calculateMonthlyExpenseTotals(transactions, selectedPeriod.year, selectedPeriod.month),
    [transactions, selectedPeriod],
  );
  const overallUsage = getBudgetUsage(expenseTotals.totalExpensesCents, budget.overallAmount);
  const hasTransactionData = transactionsLoaded;
  const remainingLabel = formatRemaining(overallUsage.remainingCents);
  const availableCategories = expenseCategories.filter(
    category => !budget.categoryBudgets?.some(item => item.category === category),
  );

  const changePeriod = event => {
    const { name, value } = event.target;
    setSelectedPeriod(period => ({ ...period, [name]: Number(value) }));
    setNewCategory('');
    setCategoryInput('');
  };

  const handleOverallSubmit = event => {
    event.preventDefault();
    const amount = Number(overallInput);
    if (!Number.isFinite(amount) || amount <= 0) return;
    dispatch(setOverallBudget({ ...selectedPeriod, amount }));
  };

  const handleCategorySubmit = async event => {
    event.preventDefault();
    const amount = Number(categoryInput);
    if (!newCategory || !Number.isFinite(amount) || amount <= 0) return;
    const result = await dispatch(
      setCategoryBudget({ ...selectedPeriod, category: newCategory, amount }),
    );
    if (result.meta.requestStatus === 'fulfilled') {
      setNewCategory('');
      setCategoryInput('');
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'overall') {
      dispatch(deleteOverallBudget(selectedPeriod));
    } else {
      dispatch(deleteCategoryBudget({ ...selectedPeriod, category: deleteTarget.category }));
    }
    setDeleteTarget(null);
  };

  const monthLabel = `${monthNames[selectedPeriod.month - 1]} ${selectedPeriod.year}`;

  return (
    <main className={css.page}>
      <header className={css.pageHeader}>
        <div>
          <p className={css.eyebrow}>PLAN WITH CONFIDENCE</p>
          <h1>Monthly budgets</h1>
          <p className={css.subtitle}>Set spending limits and stay in control.</p>
        </div>
        <div className={css.periodPicker}>
          <label>
            <span>Month</span>
            <select name="month" value={selectedPeriod.month} onChange={changePeriod}>
              {monthNames.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Year</span>
            <select name="year" value={selectedPeriod.year} onChange={changePeriod}>
              {years.map(year => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {error && (
        <Alert
          severity="error"
          className={css.errorAlert}
          action={
            isLoadError ? (
              <Button
                color="inherit"
                size="small"
                onClick={() => dispatch(fetchMonthlyBudget(selectedPeriod))}
              >
                Retry
              </Button>
            ) : undefined
          }
        >
          {error}
        </Alert>
      )}
      {!transactionsLoaded && (
        <Alert
          severity={transactionError ? 'error' : 'info'}
          className={css.errorAlert}
          action={
            transactionError ? (
              <Button color="inherit" size="small" onClick={() => dispatch(fetchTransactions())}>
                Retry transactions
              </Button>
            ) : undefined
          }
        >
          {transactionError
            ? 'Expense activity could not be loaded. Budget calculations are unavailable.'
            : 'Loading expense activity for this month…'}
        </Alert>
      )}

      {isLoading ? (
        <div className={css.loadingCard}>
          <ElementsLoader />
          <p>Loading your budget for {monthLabel}…</p>
        </div>
      ) : (
        <>
          <section className={css.summaryGrid} aria-label={`${monthLabel} budget summary`}>
            <article className={`${css.summaryCard} ${css.highlightCard}`}>
              <span>Monthly budget</span>
              <strong>
                {budget.overallAmount == null
                  ? 'Not set'
                  : `₹${formatMoney(budget.overallAmount)}`}
              </strong>
              <small>{monthLabel}</small>
            </article>
            <article className={css.summaryCard}>
              <span>Expenses this month</span>
              <strong>
                {hasTransactionData ? displayAmount(expenseTotals.totalExpensesCents) : '—'}
              </strong>
              <small>
                {hasTransactionData ? 'Expense transactions only' : 'Awaiting transaction data'}
              </small>
            </article>
            <article className={css.summaryCard}>
              <span>Budget remaining</span>
              <strong className={overallUsage.remainingCents < 0 ? css.negativeValue : ''}>
                {budget.overallAmount == null || !hasTransactionData ? '—' : remainingLabel}
              </strong>
              <small>Based on your overall limit</small>
            </article>
            <article className={css.summaryCard}>
              <span>Budget consumed</span>
              <strong>
                {budget.overallAmount == null || !hasTransactionData
                  ? '—'
                  : `${Math.round(overallUsage.percent)}%`}
              </strong>
              <small>{monthLabel}</small>
            </article>
          </section>

          <section className={css.panel}>
            <div className={css.panelHeading}>
              <div>
                <h2>Overall monthly limit</h2>
                <p>One total for all expense categories in {monthLabel}.</p>
              </div>
              {budget.overallAmount != null && (
                <button
                  type="button"
                  className={css.textButton}
                  disabled={isSaving}
                  onClick={() => setDeleteTarget({ type: 'overall' })}
                >
                  Remove
                </button>
              )}
            </div>
            <form className={css.budgetForm} onSubmit={handleOverallSubmit}>
              <label className={css.amountField}>
                <span>Monthly amount</span>
                <div className={css.amountInput}>
                  <span aria-hidden="true">₹</span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={overallInput}
                    onChange={event => setOverallInput(event.target.value)}
                    placeholder="Enter an amount"
                    aria-label="Overall monthly budget amount"
                  />
                </div>
              </label>
              <button type="submit" className={css.primaryButton} disabled={isSaving}>
                {isSaving ? 'Saving…' : budget.overallAmount == null ? 'Set budget' : 'Save changes'}
              </button>
            </form>

            {budget.overallAmount != null && hasTransactionData ? (
              <div className={css.overallProgress}>
                <BudgetProgress usage={overallUsage} label="Overall spending" />
                <p className={css.spendingCaption}>
                  {displayAmount(expenseTotals.totalExpensesCents)} spent of ₹
                  {formatMoney(budget.overallAmount)}
                </p>
                <BudgetAlert usage={overallUsage} label="Overall budget" />
              </div>
            ) : budget.overallAmount != null ? (
              <p className={css.spendingCaption}>Spending progress appears when transactions are available.</p>
            ) : null}
          </section>

          <section className={css.panel}>
            <div className={css.panelHeading}>
              <div>
                <h2>Category budgets</h2>
                <p>Set individual limits for the expense categories you use.</p>
              </div>
            </div>

            {budget.categoryBudgets.length === 0 && (
              <div className={css.emptyState}>
                <h3>No category limits for {monthLabel}</h3>
                <p>Choose an expense category below to start tracking its budget.</p>
              </div>
            )}

            <div className={css.categoryList}>
              {budget.categoryBudgets.map(item => {
                const spentCents = expenseTotals.categoryTotalsCents[item.category] || 0;
                const usage = getBudgetUsage(spentCents, item.amount);
                const remaining = formatRemaining(usage.remainingCents);

                return (
                  <article className={css.categoryCard} key={item.category}>
                    <div className={css.categoryHeading}>
                      <div>
                        <h3>{item.category}</h3>
                        <p>
                          {hasTransactionData ? displayAmount(spentCents) : '—'} spent · ₹
                          {formatMoney(item.amount)} limit
                        </p>
                      </div>
                      <button
                        type="button"
                        className={css.textButton}
                        disabled={isSaving}
                        onClick={() => setDeleteTarget({ type: 'category', category: item.category })}
                      >
                        Remove
                      </button>
                    </div>
                    {hasTransactionData ? (
                      <>
                        <BudgetProgress usage={usage} label="Category spending" />
                        <p className={css.remainingText}>Remaining: {remaining}</p>
                        <BudgetAlert usage={usage} label={`${item.category} budget`} />
                      </>
                    ) : (
                      <p className={css.remainingText}>Expense activity is unavailable.</p>
                    )}
                    <form
                      className={css.inlineForm}
                      onSubmit={event => {
                        event.preventDefault();
                        const amount = Number(categoryInputs[item.category]);
                        if (!Number.isFinite(amount) || amount <= 0) return;
                        dispatch(
                          setCategoryBudget({
                            ...selectedPeriod,
                            category: item.category,
                            amount,
                          }),
                        );
                      }}
                    >
                      <label className={css.amountField}>
                        <span>Update limit</span>
                        <div className={css.amountInput}>
                          <span aria-hidden="true">₹</span>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={categoryInputs[item.category] || ''}
                            onChange={event =>
                              setCategoryInputs(inputs => ({
                                ...inputs,
                                [item.category]: event.target.value,
                              }))
                            }
                            aria-label={`${item.category} budget amount`}
                          />
                        </div>
                      </label>
                      <button type="submit" className={css.secondaryButton} disabled={isSaving}>
                        Save
                      </button>
                    </form>
                  </article>
                );
              })}
            </div>

            {availableCategories.length > 0 ? (
              <form className={css.addCategoryForm} onSubmit={handleCategorySubmit}>
                <label className={css.amountField}>
                  <span>Expense category</span>
                  <select
                    value={newCategory}
                    onChange={event => setNewCategory(event.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Choose a category
                    </option>
                    {availableCategories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={css.amountField}>
                  <span>Monthly limit</span>
                  <div className={css.amountInput}>
                    <span aria-hidden="true">₹</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={categoryInput}
                      onChange={event => setCategoryInput(event.target.value)}
                      placeholder="Enter an amount"
                      aria-label="New category budget amount"
                    />
                  </div>
                </label>
                <button type="submit" className={css.primaryButton} disabled={isSaving || !newCategory}>
                  Add category budget
                </button>
              </form>
            ) : (
              <p className={css.allCategoriesMessage}>
                All expense categories already have a budget for this month.
              </p>
            )}
          </section>
        </>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        aria-labelledby="delete-budget-title"
      >
        <DialogTitle id="delete-budget-title">Remove this budget?</DialogTitle>
        <DialogContent>
          This only removes the budget limit. Your transaction history will not change.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" disabled={isSaving}>
            Remove budget
          </Button>
        </DialogActions>
      </Dialog>
    </main>
  );
};

export default BudgetManager;

function formatRemaining(cents) {
  return cents < 0
    ? `−${displayAmount(Math.abs(cents))}`
    : displayAmount(cents);
}

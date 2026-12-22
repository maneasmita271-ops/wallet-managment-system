import { useDispatch, useSelector } from 'react-redux';
import { useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import {
  selectTransactions,
  selectUserFirstName,
  selectTransactionsIsLoading,
  selectTransactionsError,
} from '../../redux/selectors';
import {
  fetchTransactions,
  deleteTransactionById,
} from '../../redux/transactions/transactions.operations';
import css from './HomeTab.module.css';
import TransactionDetails from './TransactionDetails/TransactionDetails';
import ElementsLoader from '../ElementsLoader/ElementsLoader';
import { ButtonAddTransaction } from '../ButtonAddTransactions/ButtonAddTransaction';
import ModalEditTransaction from '../ModalEditTransaction/ModalEditTransaction';
import { updateSelectedId } from '../../redux/transactions/transactions.slice';
import ModalAddTransaction from '../ModalAddTransaction/ModalAddTransaction';
import formatMoney from '../../utils/formatMoney';

const sumByTypeInCents = (transactions, type) =>
  transactions.reduce((total, transaction) => {
    if (transaction.type !== type) return total;
    return total + Math.round(Number(transaction.sum) * 100);
  }, 0);

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

const HomeTab = () => {
  const dispatch = useDispatch();
  const transactions = useSelector(selectTransactions);
  const isTransactionsLoading = useSelector(selectTransactionsIsLoading);
  const isTransactionsError = useSelector(selectTransactionsError);
  const userName = useSelector(selectUserFirstName);
  const [isModalEditTransactionOpen, setIsModalEditTransactionOpen] = useState(false);
  const [isAddTransactionModalOpen, setIsAddTransactionModalOpen] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const isInitialLoading = isTransactionsLoading && transactions.length === 0;
  const isDataUnavailable = transactions.length === 0 && Boolean(isTransactionsError);
  const placeholderValue = isInitialLoading ? 'Loading…' : isDataUnavailable ? '—' : null;

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [transactions],
  );
  const visibleTransactions = showAllTransactions
    ? sortedTransactions
    : sortedTransactions.slice(0, 5);
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('en-US', { month: 'long' });
  const currentYear = currentDate.getFullYear();
  const monthlyTransactions = transactions.filter(
    transaction =>
      Number(transaction.year) === currentYear && transaction.month === currentMonth,
  );
  const totalBalanceInCents =
    sumByTypeInCents(transactions, 'Income') - sumByTypeInCents(transactions, 'Expense');
  const monthlyIncomeInCents = sumByTypeInCents(monthlyTransactions, 'Income');
  const monthlyExpensesInCents = sumByTypeInCents(monthlyTransactions, 'Expense');
  const highestMonthlyTotal = Math.max(monthlyIncomeInCents, monthlyExpensesInCents, 1);
  const monthLabel = currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const displayAmount = cents => placeholderValue || `₹${formatMoney(cents / 100)}`;

  const toggleAddTransactionModal = () => {
    setIsAddTransactionModalOpen(open => !open);
  };

  const handleEditButton = id => {
    dispatch(updateSelectedId(id));
    setIsModalEditTransactionOpen(true);
  };

  const handleButtonDelete = id => {
    setDeleteTargetId(id);
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    dispatch(deleteTransactionById(deleteTargetId));
    setDeleteTargetId(null);
  };

  return (
    <>
      <div className={css.homeTabWrapper}>
        <header className={css.pageHeading}>
          <div>
            <p className={css.eyebrow}>YOUR MONEY, IN ONE PLACE</p>
            <h1 className={css.greeting}>
              Good {getGreeting()}
              {userName ? `, ${userName}` : ''}
            </h1>
            <p className={css.subtitle}>Here’s a clear view of your finances.</p>
          </div>
          <ButtonAddTransaction onClick={toggleAddTransactionModal} />
        </header>

        <section className={css.summaryGrid} aria-label="Account summary">
          <article className={`${css.summaryCard} ${css.totalCard}`}>
            <span className={css.cardLabel}>Total balance</span>
            <strong className={css.totalValue}>
              {displayAmount(totalBalanceInCents)}
            </strong>
            <span className={css.cardNote}>
              {isInitialLoading
                ? 'Fetching your transactions'
                : 'Across all recorded transactions'}
            </span>
          </article>
          <article className={css.summaryCard}>
            <span className={css.cardLabel}>Income this month</span>
            <strong className={`${css.metricValue} ${css.incomeValue}`}>
              {placeholderValue || `+${displayAmount(monthlyIncomeInCents)}`}
            </strong>
            <span className={css.cardNote}>{monthLabel}</span>
          </article>
          <article className={css.summaryCard}>
            <span className={css.cardLabel}>Expenses this month</span>
            <strong className={`${css.metricValue} ${css.expenseValue}`}>
              {placeholderValue || `−${displayAmount(monthlyExpensesInCents)}`}
            </strong>
            <span className={css.cardNote}>{monthLabel}</span>
          </article>
        </section>

        <section className={css.cashflowCard} aria-labelledby="cashflow-heading">
          <div className={css.sectionHeading}>
            <div>
              <h2 id="cashflow-heading">Monthly cash flow</h2>
              <p>{monthLabel}</p>
            </div>
          </div>
          <div className={css.cashflowRows}>
            <div className={css.cashflowRow}>
              <div className={css.cashflowLabel}>
                <span>Income</span>
                <strong>{displayAmount(monthlyIncomeInCents)}</strong>
              </div>
              <div
                className={css.track}
                role="img"
                aria-label={`Income: ${displayAmount(monthlyIncomeInCents)}`}
              >
                <span
                  className={`${css.bar} ${css.incomeBar}`}
                  style={{ width: `${(monthlyIncomeInCents / highestMonthlyTotal) * 100}%` }}
                />
              </div>
            </div>
            <div className={css.cashflowRow}>
              <div className={css.cashflowLabel}>
                <span>Expenses</span>
                <strong>{displayAmount(monthlyExpensesInCents)}</strong>
              </div>
              <div
                className={css.track}
                role="img"
                aria-label={`Expenses: ${displayAmount(monthlyExpensesInCents)}`}
              >
                <span
                  className={`${css.bar} ${css.expenseBar}`}
                  style={{ width: `${(monthlyExpensesInCents / highestMonthlyTotal) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className={css.transactionsPanel} aria-labelledby="transactions-heading">
          <div className={css.sectionHeading}>
            <div>
              <h2 id="transactions-heading">
                {showAllTransactions ? 'All transactions' : 'Recent transactions'}
              </h2>
              <p>
                {transactions.length
                  ? `${transactions.length} recorded`
                  : 'Your activity will appear here'}
              </p>
            </div>
            {transactions.length > 5 && (
              <button
                type="button"
                className={css.viewAllButton}
                onClick={() => setShowAllTransactions(showAll => !showAll)}
              >
                {showAllTransactions ? 'Show recent' : 'View all'}
              </button>
            )}
          </div>

          {isTransactionsLoading && transactions.length === 0 ? (
            <ElementsLoader />
          ) : isTransactionsError && transactions.length === 0 ? (
            <div className={css.emptyState} role="alert">
              <h3>Transactions couldn’t be loaded</h3>
              <p>Please check your connection and try again.</p>
              <button
                type="button"
                className={css.retryButton}
                onClick={() => dispatch(fetchTransactions())}
              >
                Try again
              </button>
            </div>
          ) : transactions.length === 0 ? (
            <div className={css.emptyState}>
              <h3>No transactions yet</h3>
              <p>Add your first income or expense to start tracking your finances.</p>
              <button type="button" className={css.emptyAction} onClick={toggleAddTransactionModal}>
                Add your first transaction
              </button>
            </div>
          ) : (
            <div className={css.homeTab}>
              <ul className={css.tableBody}>
                <li className={css.tableItem}>
                  <ul className={css.tableHeader}>
                    <li className={css.tableHeaderItem}>Date</li>
                    <li className={css.tableHeaderItem}>Type</li>
                    <li className={css.tableHeaderItem}>Category</li>
                    <li className={css.tableHeaderItem}>Comment</li>
                    <li className={css.tableHeaderItem}>Amount</li>
                    <li className={css.tableHeaderItem} aria-label="Actions" />
                  </ul>
                </li>
                {visibleTransactions.map(({ _id, date, type, category, comment, sum }) => (
                  <li key={_id} className={css.tableItem}>
                    <TransactionDetails
                      id={_id}
                      date={date}
                      type={type}
                      category={category}
                      comment={comment}
                      sum={sum}
                      handleEditBtn={handleEditButton}
                      handleDeleteBtn={handleButtonDelete}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
      {isModalEditTransactionOpen && (
        <ModalEditTransaction toggleModal={() => setIsModalEditTransactionOpen(false)} />
      )}
      {isAddTransactionModalOpen && (
        <ModalAddTransaction toggleModal={toggleAddTransactionModal} />
      )}
      <Dialog
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        aria-labelledby="delete-transaction-title"
        aria-describedby="delete-transaction-description"
        PaperProps={{ sx: { borderRadius: 3, padding: 1, maxWidth: 420 } }}
      >
        <DialogTitle id="delete-transaction-title">Delete transaction?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-transaction-description">
            This transaction will be permanently removed from your activity.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: '12px 24px 20px' }}>
          <Button onClick={() => setDeleteTargetId(null)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disableElevation
          >
            Delete transaction
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default HomeTab;

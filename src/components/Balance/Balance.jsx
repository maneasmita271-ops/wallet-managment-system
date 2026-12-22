import { useSelector } from 'react-redux';
import {
  selectTransactions,
  selectTransactionsIsLoading,
  selectTransactionsError,
} from '../../redux/selectors';
import formatMoney from '../../utils/formatMoney';
import css from './Balance.module.css';

const Balance = () => {
  const transactions = useSelector(selectTransactions);
  const isTransactionsLoading = useSelector(selectTransactionsIsLoading);
  const isTransactionsError = useSelector(selectTransactionsError);
  const hasNoTransactionsOnError = Boolean(isTransactionsError) && transactions.length === 0;
  const balanceInCents = transactions.reduce((balance, transaction) => {
    const amount = Math.round(Number(transaction.sum) * 100);
    return balance + (transaction.type === 'Income' ? amount : -amount);
  }, 0);

  return (
    <div className={css.balanceContainer}>
      <p className={css.balanceText}>AVAILABLE BALANCE</p>
      <p className={css.balanceBox}>
        {isTransactionsLoading && transactions.length === 0 ? (
          <span className={css.balanceSum}>Loading…</span>
        ) : hasNoTransactionsOnError ? (
          <span className={css.balanceSum}>—</span>
        ) : (
          <>
            ₹<span className={css.balanceSum}>{formatMoney(balanceInCents / 100)}</span>
          </>
        )}
      </p>
      <p className={css.balanceNote}>
        {hasNoTransactionsOnError ? 'Unable to load transactions' : 'Net of recorded transactions'}
      </p>
    </div>
  );
};

export default Balance;

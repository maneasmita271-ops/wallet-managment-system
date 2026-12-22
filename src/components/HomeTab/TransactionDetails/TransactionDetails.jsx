import DeleteButton from '../../buttons/DeleteButton/DeleteButton';
import EditButton from '../../buttons/EditButton/EditButton';
import css from './TransactionDetails.module.css';
import formatMoney from '../../../utils/formatMoney';
import { memo } from 'react';

const TransactionDetails = memo(
  ({ id, date, type, category, comment, sum, handleEditBtn, handleDeleteBtn }) => {
    const isIncome = type === 'Income';
    const listClassName = `${css.transactionDetailsList} ${
      isIncome ? css.incomeBorder : css.expanseBorder
    }`;
    const textClassName = `${css.itemValue} ${isIncome ? css.incomeText : css.expanseText}`;
    const typeOperator = isIncome ? '+' : '−';

    const formatDate = date => {
      const dateObject = new Date(date);
      if (Number.isNaN(dateObject.getTime())) return '—';
      const year = dateObject.getFullYear() % 100;
      const month = dateObject.getMonth() + 1;
      const day = dateObject.getDate();
      const formattedDate =
        (day < 10 ? '0' : '') +
        day +
        '.' +
        (month < 10 ? '0' : '') +
        month +
        '.' +
        (year < 10 ? '0' : '') +
        year;
      return formattedDate;
    };

    return (
      <ul className={listClassName}>
        <li className={css.transactionDetailsItem}>
          <p className={css.itemType}>Date</p>
          <p className={css.itemValue}>{formatDate(date)}</p>
        </li>
        <li className={css.transactionDetailsItem}>
          <p className={css.itemType}>Type</p>
          <div className={css.typeWrapper}>
            <p className={css.typeString}>{type}</p>
            <p className={css.typeOperator}>{typeOperator}</p>
          </div>
        </li>
        <li className={css.transactionDetailsItem}>
          <p className={css.itemType}>Category</p>
          <p className={css.itemValue}>{category}</p>
        </li>
        <li className={css.transactionDetailsItem}>
          <p className={css.itemType}>Comment</p>
          <p className={`${css.itemValue} ${css.comment}`}>{comment || '—'}</p>
        </li>
        <li className={css.transactionDetailsItem}>
          <p className={css.itemType}>Amount</p>
          <p className={textClassName}>
            {isIncome ? '+' : '−'}₹{formatMoney(sum)}
          </p>
        </li>
        <li className={css.transactionDetailsItem}>
          <DeleteButton
            type="button"
            aria-label={`Delete ${type.toLowerCase()} transaction`}
            onClick={() => handleDeleteBtn(id)}
          />
          <EditButton
            type="button"
            aria-label={`Edit ${type.toLowerCase()} transaction`}
            onClick={() => handleEditBtn(id)}
          />
        </li>
      </ul>
    );
  },
);

TransactionDetails.displayName = 'TransactionDetails';

export default TransactionDetails;

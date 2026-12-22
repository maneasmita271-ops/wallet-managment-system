import css from './DeleteButton.module.css'

const DeleteButton = ({ onClick, ...buttonProps }) => {
  return (
    <>
      <button
        className={css.deleteButton}
        type="button"
        onClick={onClick}
        {...buttonProps}
      >
        Delete
      </button>
    </>
  );
};

export default DeleteButton
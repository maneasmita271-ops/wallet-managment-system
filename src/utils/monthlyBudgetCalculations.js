export const calculateMonthlyExpenseTotals = (transactions, year, month) => {
  const categoryTotalsCents = {};
  let totalExpensesCents = 0;

  transactions.forEach(transaction => {
    if (transaction.type !== 'Expense') return;

    const transactionDate = new Date(transaction.date);
    if (
      Number.isNaN(transactionDate.getTime()) ||
      transactionDate.getFullYear() !== year ||
      transactionDate.getMonth() + 1 !== month
    ) {
      return;
    }

    const amountCents = Math.round(Number(transaction.sum) * 100);
    if (!Number.isFinite(amountCents)) return;

    totalExpensesCents += amountCents;
    if (transaction.category) {
      categoryTotalsCents[transaction.category] =
        (categoryTotalsCents[transaction.category] || 0) + amountCents;
    }
  });

  return { totalExpensesCents, categoryTotalsCents };
};

export const getBudgetUsage = (spentCents, budgetAmount) => {
  const budgetCents = Math.round(Number(budgetAmount) * 100);
  if (!Number.isFinite(budgetCents) || budgetCents <= 0) {
    return { percent: 0, remainingCents: 0, status: 'unset' };
  }

  const percent = (spentCents / budgetCents) * 100;
  return {
    percent,
    remainingCents: budgetCents - spentCents,
    status: percent >= 100 ? 'exceeded' : percent >= 80 ? 'warning' : 'within',
  };
};

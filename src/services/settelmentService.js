exports.calculateSettlement = (expenses) => {
  const balance = {};

  expenses.forEach((exp) => {
    const total = exp.amount;

    exp.participants.forEach((p) => {
      balance[p.userId] = (balance[p.userId] || 0) - p.share;
    });

    balance[exp.paidBy] = (balance[exp.paidBy] || 0) + total;
  });

  const creditors = [];
  const debtors = [];

  for (let user in balance) {
    if (balance[user] > 0) creditors.push({ user, amount: balance[user] });
    else if (balance[user] < 0)
      debtors.push({ user, amount: -balance[user] });
  }

  const settlements = [];

  let i = 0,
    j = 0;

  while (i < debtors.length && j < creditors.length) {
    const min = Math.min(debtors[i].amount, creditors[j].amount);

    settlements.push({
      from: debtors[i].user,
      to: creditors[j].user,
      amount: min,
    });

    debtors[i].amount -= min;
    creditors[j].amount -= min;

    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return settlements;
};
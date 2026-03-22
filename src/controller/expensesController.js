const Expense = require("../model/Expense");
const Group = require("../model/Groups");

exports.createExpense = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { amount, splitType, participants, description } = req.body;

    const expense = await Expense.create({
      groupId,
      paidBy: req.user.id,
      amount,
      splitType,
      participants,
      description,
    });

    res.json(expense);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const { groupId } = req.params;
    const expenses = await Expense.find({ groupId }).populate("paidBy participants.userId");
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const { createExpense, getExpenses } = require('../controller/expensesController');

router.post('/:groupId/create', authMiddleware, createExpense);
router.get('/:groupId', authMiddleware, getExpenses);

module.exports = router;

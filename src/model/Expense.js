const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    amount: Number,
    splitType: { type: String, enum: ["equal", "custom"] },
    participants: [
        {
            userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            share: Number,
        },
    ],
    description: String,
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Expense", expenseSchema);
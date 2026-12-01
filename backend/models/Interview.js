// WBS 2.3.1 / 2.3.2 — Interview model — Assigned: Antonio Juan Tena
const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

// One interviewee per month; the same resident can't be chosen in two consecutive months (see interviewService).
module.exports = sequelize.define('Interview', {
  month: { type: DataTypes.STRING(7), allowNull: false, unique: true, validate: { is: { args: /^\d{4}-\d{2}$/, msg: 'Month must be YYYY-MM' } } },
  selectedBy: DataTypes.INTEGER,
}, { tableName: 'interviews' })

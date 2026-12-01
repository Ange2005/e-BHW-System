// WBS 3.3 — Notification model — Assigned: Azhlie D. Ramos
const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

module.exports = sequelize.define('Notification', {
  // WBS 3.3.4 — Azhlie D. Ramos
  reminderKey: {type: DataTypes.STRING(120), unique:true},
  type: { type: DataTypes.ENUM('schedule', 'interview'), allowNull: false },
  message: { type: DataTypes.STRING(500), allowNull: false },
  read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'notifications' })

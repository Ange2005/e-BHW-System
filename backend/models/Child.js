// WBS 2.1 / 3.1.2 / 3.2 — Shared child model — Assigned: Antonio Juan Tena, Azhlie D. Ramos
const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

// A child belongs to a parent's profile (Resident). Children have no account of their own.
module.exports = sequelize.define('Child', {
  name: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: { msg: 'Child name is required' } } },
  birthdate: { type: DataTypes.DATEONLY, allowNull: false },
  createdBy: DataTypes.INTEGER,
}, { tableName: 'children' })

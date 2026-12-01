// WBS 2.1 / 3.2 / 4.2.1 — Shared medical record model — Assigned: Antonio Juan Tena, Azhlie D. Ramos, Julius P. Quijano
const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

module.exports = sequelize.define('MedicalRecord', {
  childRef: DataTypes.INTEGER, // set when the record is for a child; empty = the parent's own record
  date: { type: DataTypes.DATEONLY, allowNull: false },
  weight: DataTypes.DOUBLE, // kg
  height: DataTypes.DOUBLE, // cm
  bp: DataTypes.STRING(20), // blood pressure (pregnant)
  condition: DataTypes.STRING,
  medication: DataTypes.STRING, // maintenance medication
  notes: DataTypes.TEXT,
  updatedBy: DataTypes.INTEGER,
}, { tableName: 'medical_records' })

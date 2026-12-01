// WBS 1.5.1–1.6.2 / 4.4.1 — Medicine models — Assigned: Angelyn D. Bagunas, Julius P. Quijano
const { DataTypes: D } = require('sequelize')
const { sequelize } = require('../config/db')

const text = () => ({ type: D.STRING, allowNull: false, validate: { notEmpty: true } })
const qty = (min = 0) => ({ type: D.INTEGER, allowNull: false, validate: { min, isInt: true } })

const Batch = sequelize.define('MedicineBatch', {
    name: text(),
    strength: text(),
    form: text(),
    batch: text(),
    unit: text(),
    quantity: qty(),
    reorder: qty(),
    expiry: { type: D.DATEONLY, allowNull: false }
}, { tableName: 'medicine_batches' })

const Administration = sequelize.define('Administration', {
    quantity: qty(1),
    date: { type: D.DATEONLY, allowNull: false },
    remarks: D.TEXT
}, { tableName: 'medicine_administrations' })

const Correction = sequelize.define('StockCorrection', {
    before: qty(),
    after: qty(),
    reason: text(),
    userId: D.INTEGER
}, { tableName: 'stock_corrections' })

module.exports = { Batch, Administration, Correction }
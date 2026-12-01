const { Sequelize } = require('sequelize')
const mysql = require('mysql2/promise')

const conn = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
}
const dbName = process.env.DB_NAME || 'bhw_system'

const sequelize = new Sequelize(dbName, conn.user, conn.password, {
        host: conn.host,
        port: conn.port,
        dialect: 'mysql',
        logging: console.log,
        timezone: '+08:00',
    })
    // Creates the database if it doesn't exist yet, then creates any missing tables.
async function connectDB() {
    const c = await mysql.createConnection(conn)
    await c.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await c.end()
    require('../models') // registers models + associations
    await sequelize.sync()
        // Existing databases are not altered by sync(). Add only the missing optional columns.
    const qi = sequelize.getQueryInterface()
    const { DataTypes } = require('sequelize')
    for (const table of['medical_records', 'schedules']) {
        const columns = await qi.describeTable(table)
        if (!columns.childRef) {
            await qi.addColumn(table, 'childRef', {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: { model: 'children', key: 'id' },
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
            })
            console.log(`Database migration: added ${table}.childRef`)
        }
    }
    // WBS 3.3.4 — Azhlie D. Ramos: migrate existing databases
    if (!(await qi.describeTable('notifications')).reminderKey) {
        await qi.addColumn('notifications', 'reminderKey', {
            type: DataTypes.STRING(120),
            unique: true,
            allowNull: true
        })
    }

    // WBS 1.5.1 / 1.6.1 — Stock correction migration
    const correctionColumns = await qi.describeTable('stock_corrections')

    if (!correctionColumns.before) {
        await qi.addColumn('stock_corrections', 'before', {
            type: DataTypes.INTEGER,
            allowNull: true
        })
    }

    if (!correctionColumns.after) {
        await qi.addColumn('stock_corrections', 'after', {
            type: DataTypes.INTEGER,
            allowNull: true
        })
    }

    if (!correctionColumns.reason) {
        await qi.addColumn('stock_corrections', 'reason', {
            type: DataTypes.STRING,
            allowNull: true
        })
    }

    console.log('Database migration: stock_corrections checked')
    console.log(`MySQL connected (${dbName})`)
}
module.exports = { sequelize, connectDB }
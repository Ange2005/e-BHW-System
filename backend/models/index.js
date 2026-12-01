const { sequelize } = require('../config/db')
const User = require('./User')
const Resident = require('./Resident')
const MedicalRecord = require('./MedicalRecord')
const Schedule = require('./Schedule')
const Interview = require('./Interview')
const VaccineRequest = require('./VaccineRequest')
const Notification = require('./Notification')
const Vaccination = require('./Vaccination')
const Child = require('./Child')

// Foreign keys. "residentRef" = the resident's numeric id (Resident.residentId is the printed code, e.g. RES-XXXX).
const cascade = { foreignKey: { name: 'residentRef', allowNull: false }, onDelete: 'CASCADE' }
Resident.hasMany(MedicalRecord, { as: 'records', ...cascade })
MedicalRecord.belongsTo(Resident, cascade)
Resident.hasMany(Schedule, cascade)
Schedule.belongsTo(Resident, { as: 'resident', ...cascade })
Resident.hasMany(VaccineRequest, cascade)
VaccineRequest.belongsTo(Resident, { as: 'resident', ...cascade })
Resident.hasMany(Interview, { foreignKey: 'residentRef', onDelete: 'SET NULL' }) // keep history if a resident is deleted
Interview.belongsTo(Resident, { as: 'resident', foreignKey: 'residentRef', onDelete: 'SET NULL' })
// Children live under the parent's profile; records, schedules and vaccinations can point to a child.
const optionalChild = { foreignKey: { name: 'childRef', allowNull: true }, onDelete: 'CASCADE' }
const requiredChild = { foreignKey: { name: 'childRef', allowNull: false }, onDelete: 'CASCADE' }
Resident.hasMany(Child, { as: 'children', ...cascade })
Child.belongsTo(Resident, { as: 'parent', ...cascade })
Child.hasMany(MedicalRecord, { as: 'records', ...optionalChild })
MedicalRecord.belongsTo(Child, optionalChild)
Child.hasMany(Schedule, optionalChild)
Schedule.belongsTo(Child, { as: 'child', ...optionalChild })
Child.hasMany(Vaccination, requiredChild)
Vaccination.belongsTo(Child, requiredChild)
User.hasMany(Resident, { foreignKey: 'userId', onDelete: 'SET NULL' }) // resident account that owns a profile
Resident.belongsTo(User, { foreignKey: 'userId', onDelete: 'SET NULL' })
User.hasMany(Notification, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' })
Notification.belongsTo(User, { foreignKey: 'userId' })

// The React app reads "_id", so every record's JSON also carries it.
for (const M of [User, Resident, MedicalRecord, Schedule, Interview, VaccineRequest, Notification, Vaccination, Child]) {
  M.prototype.toJSON = function () { const v = { ...this.get(), _id: this.id }; delete v.password; return v }
}

const { Batch, Administration, Correction } = require('./Medicine')
Administration.belongsTo(Batch, {as:'batch', foreignKey:{name:'batchId',allowNull:false},onDelete:'RESTRICT'})
Administration.belongsTo(Resident, {as:'resident',foreignKey:{name:'residentRef',allowNull:false},onDelete:'RESTRICT'})
Administration.belongsTo(User, {as:'staff',foreignKey:{name:'staffId',allowNull:false},onDelete:'RESTRICT'})
Correction.belongsTo(Batch, {foreignKey:{name:'batchId',allowNull:false},onDelete:'RESTRICT'})
module.exports = { Batch, Administration, Correction, sequelize, User, Resident, MedicalRecord, Schedule, Interview, VaccineRequest, Notification, Vaccination, Child }

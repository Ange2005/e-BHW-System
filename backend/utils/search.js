const { Op } = require('sequelize')
const { Resident, Child } = require('../models')

const like = (q) => ({ [Op.like]: `%${q}%` })
// numeric ids of residents whose name or resident ID matches q
// (also finds a parent by one of their children's names)
const residentIds = async (q) => {
  const byChild = (await Child.findAll({ where: { name: like(q) }, attributes: ['residentRef'] })).map((c) => c.residentRef)
  return (await Resident.findAll({ where: { [Op.or]: [{ name: like(q) }, { residentId: like(q) }, { id: { [Op.in]: byChild } }] }, attributes: ['id'] })).map((r) => r.id)
}
// Residents (role "resident") only see records of the residents linked to their own account
const residentScope = async (req) =>
  req.user.role === 'resident'
    ? { residentRef: { [Op.in]: (await Resident.findAll({ where: { userId: req.user.id }, attributes: ['id'] })).map((r) => r.id) } }
    : {}

module.exports = { like, residentIds, residentScope }

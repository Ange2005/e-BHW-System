const { Op } = require('sequelize')
const { HttpError, asyncHandler } = require('./errors')

const PROTECTED = ['id', '_id', 'createdAt', 'updatedAt', 'createdBy']

// list/get/create/update/remove for a Sequelize model.
// scope(req)  → extra "where" for every query (residents only see their own data)
// beforeSave  → adjust/validate the body before create/update
// afterSave   → side effects (notifications) after create/update
module.exports = (Model, { include = [], order = [['createdAt', 'DESC']], filter = () => ({}), scope = () => ({}), label = 'Item', beforeSave, afterSave } = {}) => {
  const findOwn = async (req) => {
    const doc = await Model.findOne({ where: { [Op.and]: [{ id: req.params.id }, await scope(req)] }, include })
    if (!doc) throw new HttpError(404, `${label} not found`)
    return doc
  }
  // strip protected keys, '' → null, keep only real columns
  const clean = async (req, input) => {
    const body = { ...input }
    PROTECTED.forEach((k) => delete body[k])
    Object.keys(body).forEach((k) => { if (body[k] === '') body[k] = null })
    if (beforeSave) await beforeSave(req, body)
    Object.keys(body).forEach((k) => { if (!Model.rawAttributes[k]) delete body[k] })
    return body
  }
  const finish = async (req, id) => {
    const doc = await Model.findByPk(id, { include })
    if (afterSave) await afterSave(doc, req)
    return doc
  }
  return {
    list: asyncHandler(async (req, res) =>
      res.json(await Model.findAll({ where: { [Op.and]: [await filter(req.query, req), await scope(req)] }, include, order }))),
    get: asyncHandler(async (req, res) => res.json(await findOwn(req))),
    create: asyncHandler(async (req, res) => {
      const doc = await Model.create({ ...(await clean(req, req.body)), createdBy: req.user.id })
      res.status(201).json(await finish(req, doc.id))
    }),
    update: asyncHandler(async (req, res) => {
      const doc = await findOwn(req)
      await doc.update(await clean(req, req.body))
      res.json(await finish(req, doc.id))
    }),
    remove: asyncHandler(async (req, res) => {
      await (await findOwn(req)).destroy() // schedules, requests and records are removed by the database (ON DELETE CASCADE)
      res.json({ message: `${label} deleted` })
    }),
  }
}

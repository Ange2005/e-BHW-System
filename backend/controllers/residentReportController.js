// WBS 4.1.1 — Julius P. Quijano
const { Op } = require('sequelize')
const { Resident, Child, MedicalRecord } = require('../models')
const { asyncHandler } = require('../utils/errors')
exports.list = asyncHandler(async (req,res) => {
 const {type,is4Ps,from,to} = req.query
 const where = {}
 if(type) where.type=type
 if(is4Ps) where.is4Ps=is4Ps==='true'
 if(from || to) where.createdAt={...(from && {[Op.gte]:new Date(from)}),...(to && {[Op.lte]:new Date(to+'T23:59:59')})}
 res.json(await Resident.findAll({where, include: [{model: Child, as: 'children'}], order:[['name','ASC']]}))
})

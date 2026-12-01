// WBS 4.5.1 — Julius P. Quijano
const { User } = require('../models')
const { asyncHandler } = require('../utils/errors')
exports.list = asyncHandler(async(req,res)=>res.json(await User.findAll({attributes:['id','name','role','active'],where:{role:['nurse','bhw']},order:[['name','ASC']]})))

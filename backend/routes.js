const c = require('../../../controllers/scheduleController')
module.exports = (router, staff) => {
router.get('/', (req,res,next) => { req.query.category = 'vaccination'; c.list(req,res,next) })
router.patch('/:id/status', staff, (req,res,next) => { req.body = {status:req.body.status}; c.update(req,res,next) })
}

const c = require('../../../controllers/scheduleController')
module.exports = (router, staff) => {
router.get('/:id', c.get)
router.post('/', staff, (req,res,next) => { req.body.category = 'vaccination'; c.create(req,res,next) })
router.put('/:id', staff, c.update)
}

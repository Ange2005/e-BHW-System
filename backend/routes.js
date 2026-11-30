const c = require('../../../controllers/vaccineController')
module.exports = (router, staff) => {
router.post('/', staff, c.create)
router.get('/:id', staff, c.get)
}

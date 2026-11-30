const c = require('../../../controllers/vaccineController')
module.exports = (router, staff) => {
router.get('/', staff, c.list)
router.put('/:id', staff, c.update)
}

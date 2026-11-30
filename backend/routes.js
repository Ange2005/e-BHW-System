const c = require('../../../controllers/interviewController')
module.exports = (router, staff) => {
router.post('/', staff, c.select)
}

const c = require('../../../controllers/interviewController')
module.exports = (router, staff) => {
router.get('/', staff, c.history)
}

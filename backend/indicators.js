const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })
const status = b => b.quantity === 0 ? 'Out of Stock' :
    b.reorder == null ? 'Not configured' :
    b.quantity <= b.reorder ? 'Low Stock' : 'In Stock'

const expiry = b => b.expiry < today() ? 'Expired' :
    (Date.parse(b.expiry) - Date.parse(today())) / 86400000 <= 30 ?
    'Near expiry' : 'Valid'

module.exports = {status, expiry}

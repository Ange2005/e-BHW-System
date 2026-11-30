// WBS 3.1.1 / 4.5.1 — Registration, login and personnel account data — Assigned: Azhlie D. Ramos, Julius P. Quijano

const { User, Resident, Child, sequelize } = require('../models')
const { signToken } = require('../utils/auth')
const { HttpError, asyncHandler } = require('../utils/errors')

const publicUser = u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    contact: u.contact
})

const send = (res, status, user) =>
    res.status(status).json({
        token: signToken(user),
        user: publicUser(user)
    })

// Builds the resident's own profile and adds each child.
async function createProfiles(user, profile, t) {
    if (!profile || !profile.address || !profile.address.trim())
        throw new HttpError(400, 'Sitio / Purok is required')

    const pregnant = !!profile.pregnant
    const date = pregnant ? profile.dueDate : profile.birthdate

    if (!date)
        throw new HttpError(400, pregnant ?
            'Expected due date is required' :
            'Your birthdate is required')

    const children = (profile.children || []).filter(
        c => (c.name && c.name.trim()) || c.birthdate
    )

    if (children.some(c => !c.name || !c.name.trim() || !c.birthdate))
        throw new HttpError(400, 'Each child needs a name and birthdate')

    const shared = {
        address: profile.address.trim(),
        contact: user.contact,
        is4Ps: !!profile.is4Ps,
        userId: user.id,
        createdBy: user.id
    }

    const parent = await Resident.create({
        ...shared,
        name: user.name,
        type: pregnant ? 'pregnant' : 'adult',
        birthdate: date
    }, { transaction: t })

    for (const c of children)
        await Child.create({
            name: c.name.trim(),
            birthdate: c.birthdate,
            residentRef: parent.id,
            createdBy: user.id
        }, { transaction: t })
}

// Self-registration creates resident accounts only.
exports.register = asyncHandler(async(req, res) => {
    const { name, email, password, contact, profile } = req.body

    const user = await sequelize.transaction(async t => {
        const u = await User.create({
            name,
            email,
            password,
            contact,
            role: 'resident'
        }, { transaction: t })

        await createProfiles(u, profile, t)
        return u
    })

    send(res, 201, user)
})

// Login for Resident, BHW and Nurse only.
exports.login = asyncHandler(async(req, res) => {
    const body = req.body || {}
    const email = String(body.email || '').toLowerCase().trim()
    const password = String(body.password || '')

    const user = await User.scope('withPassword').findOne({
        where: { email }
    })

    if (!user || !user.password ||
        !(await user.matchPassword(password)))
        throw new HttpError(401, 'Wrong email or password')

    if (!user.active)
        throw new HttpError(403, 'Account is deactivated')

    if (!['resident', 'bhw', 'nurse'].includes(user.role))
        throw new HttpError(403, 'Account role is not supported')

    send(res, 200, user)
})

exports.me = (req, res) =>
    res.json(publicUser(req.user))
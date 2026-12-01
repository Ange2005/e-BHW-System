const { Notification } = require('../models')

// schedule.resident must be loaded (include). Only residents with a linked account get notified.
// WBS 3.3.1 / 3.3.2 / 3.3.4 (schedule changes only) — Schedule notifications — Assigned: Azhlie D. Ramos
exports.notifySchedule = async (schedule, verb) => {
  const r = schedule.resident
  if (!r?.userId) return
  await Notification.create({
    userId: r.userId, type: 'schedule',
    message: `${schedule.child?.name ?? r.name}: ${schedule.category} schedule ${verb} — ${schedule.date} ${schedule.time} at ${schedule.location}`,
  })
}

// WBS 3.4.1 — Interview notification data — Assigned: Azhlie D. Ramos
exports.notifyInterview = async (interview) => {
  const r = interview.resident
  if (r?.userId) await Notification.create({ userId: r.userId, type: 'interview', message: `${r.name} was selected as interviewee for ${interview.month}.` })
}

// WBS 3.3.4 — Azhlie D. Ramos — 24-hour appointment reminders, idempotent per schedule version.
exports.refreshReminders = async (userId) => {
  const { Schedule, Resident, Child } = require('../models')
  const { Op } = require('sequelize')
  const now = new Date(), tomorrow = new Date(now.getTime()+86400000)
  const day = d => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)
  const schedules = await Schedule.findAll({where:{status:'Scheduled',date:{[Op.between]:[day(now),day(tomorrow)]}},include:[{model:Resident,as:'resident',where:{userId}},{model:Child,as:'child'}]})
  for (const s of schedules) {
    const at = new Date(`${s.date}T${s.time}:00+08:00`)
    if (at < now || at > tomorrow) continue
    const message = `Reminder: ${s.child?.name ?? s.resident.name} — ${s.category} on ${s.date} ${s.time} at ${s.location}`
    await Notification.findOrCreate({where:{reminderKey:`${s.id}:${s.date}:${s.time}:${s.updatedAt.getTime()}`},defaults:{userId,type:'schedule',message}})
  }
}

const mongoose = require('mongoose')

const workHourSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  zone: { type: String, required: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  durationHours: { type: Number, default: 0 },
  paid: { type: Boolean, default: false }
}, { timestamps: true })

// calculate duration before save
workHourSchema.pre('save', function (next) {
  if (this.start && this.end) {
    const diff = this.end.getTime() - this.start.getTime()
    this.durationHours = Math.max(0, diff / (1000 * 60 * 60))
  } else {
    this.durationHours = 0
  }
  next()
})

module.exports = mongoose.model('WorkHour', workHourSchema)

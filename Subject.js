const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  difficulty: { type: Number, min: 1, max: 10, required: true }, // 1-10
  confidence: { type: Number, min: 1, max: 10, required: true }, // 1-10
  deadline: { type: Date, required: true },
  examDate: { type: Date, required: true },
  revisionSessions: [{
    date: Date,
    durationMinutes: Number,
    completed: { type: Boolean, default: false }
  }]
});

module.exports = mongoose.model('Subject', subjectSchema);

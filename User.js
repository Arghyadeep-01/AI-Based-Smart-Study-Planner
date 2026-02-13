const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  preferences: {
    dailyStudyHours: { type: Number, default: 4 },
    preferredStartTime: { type: String, default: "09:00" }
  }
});

module.exports = mongoose.model('User', userSchema);

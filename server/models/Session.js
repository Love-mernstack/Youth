const mongoose = require('mongoose');

const poseAttemptSchema = new mongoose.Schema({
  poseId: {
    type: String,
    required: true
  },
  poseName: {
    type: String,
    required: true
  },
  accuracy: {
    type: Number,    // 0-100 percentage
    required: true
  },
  holdDuration: {
    type: Number,    // seconds the pose was held correctly
    default: 0
  },
  pointsEarned: {
    type: Number,
    default: 0
  },
  feedback: [{
    joint: String,
    message: String,
    deviation: Number  // degrees off from ideal
  }]
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  duration: {
    type: Number,     // total session duration in seconds
    required: true
  },
  posesAttempted: [poseAttemptSchema],
  totalPointsEarned: {
    type: Number,
    default: 0
  },
  averageAccuracy: {
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Session', sessionSchema);

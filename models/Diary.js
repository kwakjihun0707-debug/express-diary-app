const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    mood: {
      type: String,
      default: '보통'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Diary || mongoose.model('Diary', diarySchema);

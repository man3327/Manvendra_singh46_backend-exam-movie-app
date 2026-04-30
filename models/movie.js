const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  movieName: {
    type: String,
    required: true,
    trim: true,
    immutable: true
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  },
  isAdult: {
    type: Boolean,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);

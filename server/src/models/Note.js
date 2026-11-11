const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  label: { type: String, trim: true, default: '' },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  radiusMeters: { type: Number, required: true, validate: value => Number.isFinite(value) && value > 0 },
}, { _id: false });

const noteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  text: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  locations: { type: [locationSchema], default: [] },
}, {
  timestamps: true,
  bufferCommands: false,
  toJSON: {
    transform(document, result) {
      // Preserve the existing API's string id for React and DELETE requests.
      result.id = result._id.toString();
      delete result._id;
      delete result.__v;
      return result;
    },
  },
});

module.exports = mongoose.model('Note', noteSchema, 'notes');

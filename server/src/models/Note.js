const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  userId: { type: String, required: true, trim: true },
  text: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  locations: { type: [mongoose.Schema.Types.Mixed], default: [] },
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

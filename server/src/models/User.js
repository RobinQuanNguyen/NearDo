const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
}, {
  timestamps: true,
  bufferCommands: false,
  toJSON: {
    transform(document, result) {
      result.id = result._id.toString();
      delete result._id;
      delete result.__v;
      delete result.passwordHash;
      return result;
    },
  },
});

module.exports = mongoose.model('User', userSchema);

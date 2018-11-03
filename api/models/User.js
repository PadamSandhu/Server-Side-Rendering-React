const mongoose = require('mongoose');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    googleId: {
      type: String,
      required: true,
      index: true,
      trim: true
    },
    displayName: {
      type: String,
      default: '',
      trim: true
    },
    email: {
      type: String,
      default: '',
      trim: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        return {
          id: String(ret._id),
          googleId: ret.googleId,
          displayName: ret.displayName,
          role: ret.role
        };
      }
    }
  }
);

module.exports = mongoose.models.users || mongoose.model('users', userSchema);

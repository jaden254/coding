
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    resetPasswordTokenHash: {
      type: String,
      select: false
    },

    resetPasswordExpires: {
      type: Date,
      select: false
    },

    notificationPreference: {
      type: String,
      enum: ['email', 'none'],
      default: 'email'
    },

    partnerName: {
      type: String,
      trim: true,
      maxlength: 120
    },

    role: {
      type: String,
      enum: ['citizen', 'moderator', 'partner', 'admin'],
      default: 'citizen'
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const User =
  mongoose.models.User || mongoose.model('User', userSchema);

export default User;

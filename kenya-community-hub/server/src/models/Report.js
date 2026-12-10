
import mongoose from 'mongoose'

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    category: {
      type: String,
      required: true,
      enum: [
        'Roads',
        'Water',
        'Garbage',
        'Drainage',
        'Electricity',
        'Security',
        'Other'
      ]
    },

    county: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    latitude: {
      type: Number,
      min: -90,
      max: 90
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180
    },

    privacyLevel: {
      type: String,
      enum: ['public', 'private'],
      default: 'public'
    },

    referenceCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true
    },

    routedTo: {
      type: String,
      trim: true,
      maxlength: 120
    },

    confirmations: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],

    confirmationCount: {
      type: Number,
      default: 0,
      min: 0
    },

    timeline: [{
      status: {
        type: String,
        required: true
      },
      note: {
        type: String,
        trim: true,
        maxlength: 300
      },
      at: {
        type: Date,
        default: Date.now
      }
    }],

    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },

    status: {
      type: String,
      enum: [
        'Pending',
        'Under Review',
        'Verified',
        'Forwarded',
        'In Progress',
        'Resolved',
        'Rejected'
      ],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
)

reportSchema.index({ submittedBy: 1, createdAt: -1 })
reportSchema.index({ county: 1, category: 1, status: 1 })

const Report = mongoose.model('Report', reportSchema)

export default Report
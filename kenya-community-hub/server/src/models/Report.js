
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

const Report = mongoose.model('Report', reportSchema)

export default Report
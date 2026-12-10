import mongoose from 'mongoose'

const serviceSubmissionSchema = new mongoose.Schema(
  {
    serviceSlug: {
      type: String,
      required: true,
      enum: [
        'kazi-connect',
        'elimu-connect',
        'kilimo-connect',
        'soko-kenya',
        'mtaa-watch',
        'huduma-guide',
        'community-voice',
        'help-centre',
        'afya-connect',
        'mazingira-connect'
      ],
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    county: {
      type: String,
      trim: true,
      maxlength: 60
    },
    location: {
      type: String,
      trim: true,
      maxlength: 150
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Forwarded', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending'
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
    }]
  },
  {
    timestamps: true
  }
)

serviceSubmissionSchema.index({ submittedBy: 1, createdAt: -1 })

const ServiceSubmission = mongoose.model('ServiceSubmission', serviceSubmissionSchema)

export default ServiceSubmission

import mongoose from 'mongoose'

const partnerSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    category: {
      type: String,
      required: true,
      enum: ['services', 'opportunities', 'community', 'resources']
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    websiteUrl: {
      type: String,
      required: true,
      trim: true
    },
    sourceName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    lastVerifiedAt: {
      type: Date,
      required: true
    },
    featured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)

partnerSchema.index({ category: 1, featured: -1, name: 1 })

const Partner = mongoose.model('Partner', partnerSchema)

export default Partner

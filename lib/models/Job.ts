import mongoose, { type Document, Schema } from "mongoose"

export interface IJob extends Document {
  title: string
  company: string
  description: string
  requirements: string[]
  location: string
  jobType: "full-time" | "part-time" | "contract" | "internship"
  salaryRange: {
    min?: number
    max?: number
    currency: string
  }
  skills: string[]
  experience: string
  postedDate: Date
  source: "jsearch" | "linkedin" | "internshala" | "internal"
  externalUrl?: string
  externalId?: string
  matchScore?: number
  createdAt: Date
  updatedAt: Date
}

const jobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: [true, "Please provide a job title"],
    },
    company: {
      type: String,
      required: [true, "Please provide a company name"],
    },
    description: {
      type: String,
      required: [true, "Please provide job description"],
    },
    requirements: [String],
    location: {
      type: String,
      required: [true, "Please provide a location"],
    },
    jobType: {
      type: String,
      enum: ["full-time", "part-time", "contract", "internship"],
      default: "full-time",
    },
    salaryRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: "USD",
      },
    },
    skills: [String],
    experience: String,
    postedDate: {
      type: Date,
      default: Date.now,
    },
    source: {
      type: String,
      enum: ["jsearch", "linkedin", "internshala", "internal"],
      required: true,
    },
    externalUrl: String,
    externalId: String,
    matchScore: Number,
  },
  {
    timestamps: true,
  },
)

// Create index for faster searches
jobSchema.index({ title: "text", description: "text", company: "text" })
jobSchema.index({ skills: 1 })
jobSchema.index({ location: 1 })

export default mongoose.models.Job || mongoose.model<IJob>("Job", jobSchema)

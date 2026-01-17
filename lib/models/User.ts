import mongoose, { type Document, Schema } from "mongoose"
import bcryptjs from "bcryptjs"

export interface IUser extends Document {
  email: string
  password: string
  firstName: string
  lastName: string
  profile: {
    bio?: string
    location?: string
    profilePicture?: string
  }
  skills: Array<{
    name: string
    level: "beginner" | "intermediate" | "advanced" | "expert"
    yearsOfExperience?: number
  }>
  preferences: {
    jobTypes: string[]
    industries: string[]
    salaryRange: {
      min?: number
      max?: number
    }
    experience?: string
  }
  savedJobs: mongoose.Types.ObjectId[]
  appliedJobs: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
  comparePassword(password: string): Promise<boolean>
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Invalid email format"],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false,
    },
    firstName: {
      type: String,
      required: [true, "Please provide a first name"],
    },
    lastName: {
      type: String,
      required: [true, "Please provide a last name"],
    },
    profile: {
      bio: String,
      location: String,
      profilePicture: String,
    },
    skills: [
      {
        name: {
          type: String,
          required: true,
        },
        level: {
          type: String,
          enum: ["beginner", "intermediate", "advanced", "expert"],
          default: "intermediate",
        },
        yearsOfExperience: Number,
      },
    ],
    preferences: {
      jobTypes: [String],
      industries: [String],
      salaryRange: {
        min: Number,
        max: Number,
      },
      experience: String,
    },
    savedJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
      },
    ],
    appliedJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()

  try {
    const salt = await bcryptjs.genSalt(10)
    this.password = await bcryptjs.hash(this.password, salt)
    next()
  } catch (error) {
    next(error as Error)
  }
})

userSchema.methods.comparePassword = async function (password: string) {
  return await bcryptjs.compare(password, this.password)
}

export default mongoose.models.User || mongoose.model<IUser>("User", userSchema)

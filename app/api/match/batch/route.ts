import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import User from "@/lib/models/User"
import { verifyToken } from "@/lib/auth"
import { matchUserSkillsWithJob } from "@/lib/services/geminiMatcher"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const { jobIds } = await request.json()

    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return NextResponse.json({ error: "Invalid job IDs" }, { status: 400 })
    }

    const jobs = await Job.find({ _id: { $in: jobIds } })

    console.log(`[v0] Processing ${jobs.length} jobs for skill matching`)

    const matches = await Promise.all(
      jobs.map(async (job) => {
        const match = await matchUserSkillsWithJob(user.skills, job.title, job.description, job.requirements)
        return {
          jobId: job._id.toString(),
          jobTitle: job.title,
          company: job.company,
          matchPercentage: match?.matchPercentage || 0,
          matchedSkills: match?.matchedSkills || [],
          missingSkills: match?.missingSkills || [],
        }
      }),
    )

    // Sort by match percentage
    matches.sort((a, b) => b.matchPercentage - a.matchPercentage)

    return NextResponse.json({
      success: true,
      count: matches.length,
      data: matches,
    })
  } catch (error) {
    console.error("[v0] Batch match error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

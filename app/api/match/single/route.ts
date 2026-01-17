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

    const { jobId } = await request.json()

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const job = await Job.findById(jobId)
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    const match = await matchUserSkillsWithJob(user.skills, job.title, job.description, job.requirements)

    if (!match) {
      return NextResponse.json({ error: "Failed to match skills" }, { status: 500 })
    }

    match.jobId = jobId

    return NextResponse.json({
      success: true,
      data: match,
    })
  } catch (error) {
    console.error("[v0] Single match error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

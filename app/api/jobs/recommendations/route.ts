import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import User from "@/lib/models/User"
import { verifyToken } from "@/lib/auth"
import { matchUserSkillsWithJob } from "@/lib/services/geminiMatcher"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.skills.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Add skills to get recommendations",
        recommendations: [],
      })
    }

    // Build filter based on user preferences
    const filter: any = {}

    if (user.preferences.jobTypes && user.preferences.jobTypes.length > 0) {
      filter.jobType = { $in: user.preferences.jobTypes }
    }

    if (user.preferences.location) {
      filter.location = { $regex: user.preferences.location, $options: "i" }
    }

    // Get potential jobs
    const jobs = await Job.find(filter)
      .limit(limit * 2)
      .sort({ postedDate: -1 })

    console.log(`[v0] Processing ${jobs.length} jobs for recommendations`)

    const recommendations = await Promise.all(
      jobs.slice(0, limit).map(async (job) => {
        const match = await matchUserSkillsWithJob(user.skills, job.title, job.description, job.requirements)

        return {
          jobId: job._id.toString(),
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.description.substring(0, 200) + "...",
          matchScore: match?.matchPercentage || 0,
          matchedSkills: match?.matchedSkills.slice(0, 3) || [],
          missingSkills: match?.missingSkills.slice(0, 2) || [],
          strengths: match?.strengths || [],
          salary: job.salaryRange,
          jobType: job.jobType,
        }
      }),
    )

    // Sort by match score
    recommendations.sort((a, b) => b.matchScore - a.matchScore)

    return NextResponse.json({
      success: true,
      count: recommendations.length,
      recommendations,
    })
  } catch (error) {
    console.error("[v0] Recommendations error:", error)
    return NextResponse.json({ error: "Failed to get recommendations" }, { status: 500 })
  }
}

import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const jobId = searchParams.get("jobId")
    const limit = Number.parseInt(searchParams.get("limit") || "5")

    if (!jobId) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 })
    }

    const job = await Job.findById(jobId)
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Find related jobs based on skills and job title
    const relatedJobs = await Job.find({
      _id: { $ne: jobId },
      $or: [
        { skills: { $in: job.skills } },
        { title: { $regex: job.title.split(" ")[0], $options: "i" } },
        { company: job.company },
      ],
    })
      .limit(limit)
      .sort({ postedDate: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      count: relatedJobs.length,
      data: relatedJobs,
    })
  } catch (error) {
    console.error("[v0] Related jobs error:", error)
    return NextResponse.json({ error: "Failed to get related jobs" }, { status: 500 })
  }
}

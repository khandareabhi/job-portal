import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q") || ""
    const location = searchParams.get("location")
    const jobType = searchParams.get("jobType")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    // Build query filter
    const filter: any = {}

    if (query) {
      filter.$text = { $search: query }
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" }
    }

    if (jobType) {
      filter.jobType = jobType
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Execute query
    const jobs = await Job.find(filter).limit(limit).skip(skip).sort({ postedDate: -1 })

    const total = await Job.countDocuments(filter)

    return NextResponse.json({
      success: true,
      data: jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("[v0] Job search error:", error)
    return NextResponse.json({ error: "Failed to search jobs" }, { status: 500 })
  }
}

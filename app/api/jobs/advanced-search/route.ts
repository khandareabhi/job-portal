import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const {
      keywords,
      location,
      jobType,
      salaryMin,
      salaryMax,
      skills,
      experience,
      source,
      page = 1,
      limit = 10,
    } = await request.json()

    const filter: any = {}

    // Text search on keywords
    if (keywords) {
      filter.$text = { $search: keywords }
    }

    // Location filter
    if (location) {
      filter.location = { $regex: location, $options: "i" }
    }

    // Job type filter
    if (jobType && jobType.length > 0) {
      filter.jobType = { $in: jobType }
    }

    // Salary range filter
    if (salaryMin || salaryMax) {
      filter.$and = [
        salaryMin ? { "salaryRange.max": { $gte: salaryMin } } : {},
        salaryMax ? { "salaryRange.min": { $lte: salaryMax } } : {},
      ].filter((f) => Object.keys(f).length > 0)
    }

    // Skills filter
    if (skills && skills.length > 0) {
      filter.skills = { $in: skills }
    }

    // Source filter
    if (source && source.length > 0) {
      filter.source = { $in: source }
    }

    // Pagination
    const skip = (page - 1) * limit

    // Execute query
    const jobs = await Job.find(filter).limit(limit).skip(skip).sort({ postedDate: -1 }).lean()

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
    console.error("[v0] Advanced search error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}

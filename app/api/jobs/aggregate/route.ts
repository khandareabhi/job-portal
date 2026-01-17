import { connectDB } from "@/lib/db"
import { aggregateJobsFromAllSources } from "@/lib/services/jobAggregators"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { query, location, jobType } = await request.json()

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    console.log("[v0] Starting job aggregation for query:", query)

    const jobs = await aggregateJobsFromAllSources(query, location, jobType)

    return NextResponse.json(
      {
        success: true,
        message: "Jobs aggregated successfully",
        count: jobs.length,
        data: jobs,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Job aggregation API error:", error)
    return NextResponse.json({ error: "Failed to aggregate jobs" }, { status: 500 })
  }
}

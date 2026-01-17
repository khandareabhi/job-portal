import { connectDB } from "@/lib/db"
import Job from "@/lib/models/Job"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const limit = Number.parseInt(searchParams.get("limit") || "5")

    // Get trending skills from recent job postings
    const trendingSkills = await Job.aggregate([
      {
        $match: {
          postedDate: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
      },
      {
        $unwind: "$skills",
      },
      {
        $group: {
          _id: "$skills",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: limit,
      },
    ])

    // Get trending companies
    const trendingCompanies = await Job.aggregate([
      {
        $match: {
          postedDate: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: "$company",
          jobCount: { $sum: 1 },
        },
      },
      {
        $sort: { jobCount: -1 },
      },
      {
        $limit: limit,
      },
    ])

    // Get trending job titles
    const trendingTitles = await Job.aggregate([
      {
        $match: {
          postedDate: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: "$title",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: limit,
      },
    ])

    return NextResponse.json({
      success: true,
      trendingSkills: trendingSkills.map((item) => ({
        skill: item._id,
        count: item.count,
      })),
      trendingCompanies: trendingCompanies.map((item) => ({
        company: item._id,
        count: item.jobCount,
      })),
      trendingTitles: trendingTitles.map((item) => ({
        title: item._id,
        count: item.count,
      })),
    })
  } catch (error) {
    console.error("[v0] Trending jobs error:", error)
    return NextResponse.json({ error: "Failed to get trending data" }, { status: 500 })
  }
}

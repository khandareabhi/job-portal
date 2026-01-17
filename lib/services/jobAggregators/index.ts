import { fetchJobsFromJSearch } from "./jsearch"
import { fetchJobsFromLinkedIn } from "./linkedin"
import { fetchJobsFromInternshala } from "./internshala"
import Job from "@/lib/models/Job"

export async function aggregateJobsFromAllSources(query: string, location?: string, jobType?: string) {
  try {
    console.log("[v0] Starting job aggregation from all sources")

    // Fetch from all sources in parallel
    const [jsearchJobs, linkedinJobs, internshalaJobs] = await Promise.allSettled([
      fetchJobsFromJSearch(query, location, jobType),
      fetchJobsFromLinkedIn(query, location, jobType),
      fetchJobsFromInternshala(query, location, jobType),
    ])

    const jobs = [
      ...(jsearchJobs.status === "fulfilled" ? jsearchJobs.value : []),
      ...(linkedinJobs.status === "fulfilled" ? linkedinJobs.value : []),
      ...(internshalaJobs.status === "fulfilled" ? internshalaJobs.value : []),
    ]

    console.log(`[v0] Aggregated ${jobs.length} jobs from all sources`)

    // Save jobs to database if not already present
    for (const job of jobs) {
      const exists = await Job.findOne({
        externalId: job.externalId,
        source: job.source,
      })

      if (!exists) {
        await Job.create(job)
      }
    }

    return jobs
  } catch (error) {
    console.error("[v0] Job aggregation error:", error)
    return []
  }
}

export { fetchJobsFromJSearch, fetchJobsFromLinkedIn, fetchJobsFromInternshala }

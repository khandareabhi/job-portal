import axios from "axios"

interface JSearchJob {
  job_id: string
  job_title: string
  employer_name: string
  job_description: string
  job_required_skills: string[]
  job_job_title: string
  job_employment_type: string
  job_city?: string
  job_state?: string
  job_country?: string
  job_salary_max?: number
  job_salary_min?: number
  job_salary_currency?: string
  job_posted_at_timestamp?: number
  job_apply_link?: string
}

export async function fetchJobsFromJSearch(query: string, location?: string, jobType?: string): Promise<any[]> {
  try {
    const params: any = {
      q: query,
      date_posted: "month",
    }

    if (location) {
      params.location = location
    }

    if (jobType) {
      params.employment_type = jobType
    }

    const response = await axios.get("https://jsearch.p.rapidapi.com/search", {
      params,
      headers: {
        "X-RapidAPI-Key": process.env.JSEARCH_API_KEY,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    })

    console.log("[v0] JSearch API response received")

    return response.data.data?.map((job: JSearchJob) => ({
      title: job.job_title,
      company: job.employer_name,
      description: job.job_description || "",
      requirements: job.job_required_skills || [],
      location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(", "),
      jobType: normalizeJobType(job.job_employment_type),
      salaryRange: {
        min: job.job_salary_min,
        max: job.job_salary_max,
        currency: job.job_salary_currency || "USD",
      },
      skills: job.job_required_skills || [],
      experience: "",
      source: "jsearch" as const,
      externalUrl: job.job_apply_link,
      externalId: job.job_id,
      postedDate: job.job_posted_at_timestamp ? new Date(job.job_posted_at_timestamp * 1000) : new Date(),
    }))
  } catch (error) {
    console.error("[v0] JSearch API error:", error)
    return []
  }
}

function normalizeJobType(type: string): string {
  const typeMap: Record<string, string> = {
    FULLTIME: "full-time",
    FULL_TIME: "full-time",
    PARTTIME: "part-time",
    PART_TIME: "part-time",
    CONTRACT: "contract",
    INTERNSHIP: "internship",
  }
  return typeMap[type?.toUpperCase()] || "full-time"
}

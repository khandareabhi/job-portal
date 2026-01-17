import axios from "axios"

interface LinkedInJob {
  id: string
  title: string
  company: {
    name: string
  }
  description: string
  location?: {
    city?: string
    state?: string
    country?: string
  }
  workplaceType?: string
  seniority?: string
  employmentType?: string
  salary?: {
    salary_min?: number
    salary_max?: number
    salary_currency?: string
  }
  skills?: Array<{ name: string }>
  externalUrl?: string
  postedDate?: string
}

export async function fetchJobsFromLinkedIn(query: string, location?: string, jobType?: string): Promise<any[]> {
  try {
    // LinkedIn API integration via RapidAPI
    const params: any = {
      keywords: query,
      limit: 20,
    }

    if (location) {
      params.location = location
    }

    const response = await axios.get("https://linkedin-jobs-api.p.rapidapi.com/search-jobs", {
      params,
      headers: {
        "X-RapidAPI-Key": process.env.LINKEDIN_API_KEY,
        "X-RapidAPI-Host": "linkedin-jobs-api.p.rapidapi.com",
      },
    })

    console.log("[v0] LinkedIn API response received")

    return response.data?.data?.map((job: LinkedInJob) => ({
      title: job.title,
      company: job.company?.name || "Unknown",
      description: job.description || "",
      requirements: job.skills?.map((s: any) => s.name) || [],
      location: [job.location?.city, job.location?.state, job.location?.country].filter(Boolean).join(", "),
      jobType: normalizeJobType(job.employmentType),
      salaryRange: {
        min: job.salary?.salary_min,
        max: job.salary?.salary_max,
        currency: job.salary?.salary_currency || "USD",
      },
      skills: job.skills?.map((s: any) => s.name) || [],
      experience: job.seniority || "",
      source: "linkedin" as const,
      externalUrl: job.externalUrl,
      externalId: job.id,
      postedDate: job.postedDate ? new Date(job.postedDate) : new Date(),
    }))
  } catch (error) {
    console.error("[v0] LinkedIn API error:", error)
    return []
  }
}

function normalizeJobType(type?: string): string {
  if (!type) return "full-time"
  const typeMap: Record<string, string> = {
    FULLTIME: "full-time",
    FULL_TIME: "full-time",
    PARTTIME: "part-time",
    PART_TIME: "part-time",
    CONTRACT: "contract",
    TEMPORARY: "contract",
    INTERNSHIP: "internship",
  }
  return typeMap[type?.toUpperCase()] || "full-time"
}

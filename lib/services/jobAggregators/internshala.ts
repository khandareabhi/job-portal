import axios from "axios"

interface InternshalaJob {
  id: string
  title: string
  company_name: string
  description: string
  skills_required: string[]
  location: string
  job_type: string
  stipend?: {
    lower?: number
    upper?: number
    currency?: string
  }
  posted_on: string
  apply_url?: string
}

export async function fetchJobsFromInternshala(query: string, location?: string, jobType?: string): Promise<any[]> {
  try {
    // Internshala API integration
    const params: any = {
      q: query,
    }

    if (location) {
      params.location = location
    }

    const response = await axios.get("https://internshala.com/api/v1/search_internships/", {
      params,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    console.log("[v0] Internshala API response received")

    return response.data?.internships?.map((job: InternshalaJob) => ({
      title: job.title,
      company: job.company_name,
      description: job.description || "",
      requirements: job.skills_required || [],
      location: job.location,
      jobType: normalizeJobType(job.job_type),
      salaryRange: {
        min: job.stipend?.lower,
        max: job.stipend?.upper,
        currency: job.stipend?.currency || "INR",
      },
      skills: job.skills_required || [],
      experience: "",
      source: "internshala" as const,
      externalUrl: job.apply_url,
      externalId: job.id,
      postedDate: new Date(job.posted_on),
    }))
  } catch (error) {
    console.error("[v0] Internshala API error:", error)
    return []
  }
}

function normalizeJobType(type: string): string {
  const typeMap: Record<string, string> = {
    INTERNSHIP: "internship",
    FULL_TIME: "full-time",
    PART_TIME: "part-time",
    CONTRACT: "contract",
  }
  return typeMap[type?.toUpperCase()] || "internship"
}

import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

interface SkillMatch {
  jobTitle: string
  matchPercentage: number
  matchedSkills: string[]
  missingSkills: string[]
  strengths: string[]
  recommendations: string[]
}

export async function matchSkillsWithJob(
  userSkills: Array<{ name: string; level: string }>,
  jobDescription: string,
  jobTitle: string,
  jobRequirements: string[],
): Promise<SkillMatch> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    const prompt = `You are a professional job matcher. Analyze the user's skills against this job posting.

User Skills:
${userSkills.map((s) => `- ${s.name} (${s.level})`).join("\n")}

Job Title: ${jobTitle}
Job Requirements: ${jobRequirements.join(", ")}
Job Description: ${jobDescription}

Provide a JSON response with:
1. matchPercentage (0-100)
2. matchedSkills (array of skills they have that match)
3. missingSkills (array of required skills they lack)
4. strengths (2-3 strengths for this role)
5. recommendations (2-3 recommendations to improve match)

Respond ONLY with valid JSON, no markdown.`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    // Parse the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      console.error("[v0] Failed to extract JSON from response:", responseText)
      throw new Error("Invalid response format")
    }

    const parsed = JSON.parse(jsonMatch[0])

    return {
      jobTitle,
      matchPercentage: parsed.matchPercentage || 0,
      matchedSkills: parsed.matchedSkills || [],
      missingSkills: parsed.missingSkills || [],
      strengths: parsed.strengths || [],
      recommendations: parsed.recommendations || [],
    }
  } catch (error) {
    console.error("[v0] Skill matching error:", error)
    throw error
  }
}

export async function extractSkillsFromJobDescription(jobDescription: string): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    const prompt = `Extract all technical and professional skills mentioned in this job description. Return as a JSON array of skills.

Job Description:
${jobDescription}

Respond ONLY with valid JSON array like: ["skill1", "skill2", "skill3"]`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    const jsonMatch = responseText.match(/\[[\s\S]*\]/)
    if (!jsonMatch) {
      throw new Error("Invalid response format")
    }

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error("[v0] Skill extraction error:", error)
    throw error
  }
}

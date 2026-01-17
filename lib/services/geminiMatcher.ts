import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export interface SkillMatch {
  jobId: string
  matchPercentage: number
  matchedSkills: Array<{
    skill: string
    userLevel: string
    required: boolean
  }>
  missingSkills: string[]
  strengths: string[]
  recommendations: string[]
  matchReason: string
}

export interface BatchSkillMatch {
  userId: string
  matches: Array<{
    jobId: string
    jobTitle: string
    company: string
    matchPercentage: number
    matchedSkills: string[]
    missingSkills: string[]
  }>
}

async function parseGeminiResponse(text: string): Promise<any> {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      console.error("[v0] No JSON found in response:", text)
      return null
    }
    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error("[v0] Failed to parse Gemini response:", error)
    return null
  }
}

export async function matchUserSkillsWithJob(
  userSkills: Array<{ name: string; level: string; yearsOfExperience?: number }>,
  jobTitle: string,
  jobDescription: string,
  jobRequirements: string[],
): Promise<SkillMatch | null> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `You are an expert job matching AI. Analyze how well a candidate matches a job based on their skills.

Candidate Skills:
${userSkills.map((s) => `- ${s.name} (${s.level}${s.yearsOfExperience ? ` - ${s.yearsOfExperience} years` : ""})`).join("\n")}

Job Position: ${jobTitle}
Job Requirements: ${jobRequirements.join(", ")}
Job Description: ${jobDescription.substring(0, 1000)}...

Analyze the match and respond ONLY with valid JSON (no markdown):
{
  "matchPercentage": <0-100>,
  "matchedSkills": [
    {"skill": "name", "userLevel": "level", "required": true/false}
  ],
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["strength1", "strength2"],
  "recommendations": ["rec1", "rec2"],
  "matchReason": "brief explanation"
}`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    const parsed = await parseGeminiResponse(responseText)
    if (!parsed) return null

    return {
      jobId: "temp",
      matchPercentage: Math.min(100, Math.max(0, parsed.matchPercentage || 0)),
      matchedSkills: parsed.matchedSkills || [],
      missingSkills: parsed.missingSkills || [],
      strengths: parsed.strengths || [],
      recommendations: parsed.recommendations || [],
      matchReason: parsed.matchReason || "",
    }
  } catch (error) {
    console.error("[v0] Skill matching error:", error)
    return null
  }
}

export async function extractSkillsFromText(text: string): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `Extract all technical and professional skills from this text. Focus on specific skills, tools, languages, and frameworks.

Text:
${text}

Respond with ONLY a JSON array of skills: ["skill1", "skill2", "skill3"]`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    const parsed = await parseGeminiResponse(responseText)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error("[v0] Skill extraction error:", error)
    return []
  }
}

export async function analyzeJobRequirements(jobDescription: string): Promise<{
  requiredSkills: string[]
  preferredSkills: string[]
  seniorityLevel: string
  keyResponsibilities: string[]
}> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `Analyze this job description and extract key information.

Job Description:
${jobDescription}

Respond with ONLY valid JSON:
{
  "requiredSkills": ["skill1", "skill2"],
  "preferredSkills": ["skill1", "skill2"],
  "seniorityLevel": "junior|mid|senior",
  "keyResponsibilities": ["responsibility1", "responsibility2"]
}`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    const parsed = await parseGeminiResponse(responseText)
    return (
      parsed || {
        requiredSkills: [],
        preferredSkills: [],
        seniorityLevel: "mid",
        keyResponsibilities: [],
      }
    )
  } catch (error) {
    console.error("[v0] Job analysis error:", error)
    return {
      requiredSkills: [],
      preferredSkills: [],
      seniorityLevel: "mid",
      keyResponsibilities: [],
    }
  }
}

export async function generateCareerRecommendations(
  userSkills: Array<{ name: string; level: string }>,
  yearsExperience: number,
): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `Based on these skills and experience, what career recommendations would you give?

Skills:
${userSkills.map((s) => `- ${s.name} (${s.level})`).join("\n")}

Years of Experience: ${yearsExperience}

Provide 5 specific career development recommendations. Respond with ONLY a JSON array:
["recommendation1", "recommendation2", "recommendation3", "recommendation4", "recommendation5"]`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    const parsed = await parseGeminiResponse(responseText)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error("[v0] Recommendation generation error:", error)
    return []
  }
}

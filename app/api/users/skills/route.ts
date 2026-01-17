import { connectDB } from "@/lib/db"
import User from "@/lib/models/User"
import { verifyToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      skills: user.skills,
    })
  } catch (error) {
    console.error("[v0] Get skills error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { name, level, yearsOfExperience } = await request.json()

    if (!name || !level) {
      return NextResponse.json({ error: "Name and level are required" }, { status: 400 })
    }

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check if skill already exists
    const skillExists = user.skills.find((s: any) => s.name.toLowerCase() === name.toLowerCase())

    if (skillExists) {
      return NextResponse.json({ error: "Skill already exists" }, { status: 409 })
    }

    user.skills.push({
      name,
      level,
      yearsOfExperience,
    })

    await user.save()

    return NextResponse.json(
      {
        success: true,
        message: "Skill added",
        skills: user.skills,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Add skill error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { skillName } = await request.json()

    if (!skillName) {
      return NextResponse.json({ error: "Skill name is required" }, { status: 400 })
    }

    const user = await User.findById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    user.skills = user.skills.filter((s: any) => s.name.toLowerCase() !== skillName.toLowerCase())
    await user.save()

    return NextResponse.json({
      success: true,
      message: "Skill removed",
      skills: user.skills,
    })
  } catch (error) {
    console.error("[v0] Delete skill error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X } from "lucide-react"
import { toast } from "sonner"

interface Skill {
  name: string
  level: "beginner" | "intermediate" | "advanced" | "expert"
  yearsOfExperience?: number
}

interface SkillInputProps {
  skills: Skill[]
  onSkillsChange: (skills: Skill[]) => void
  token: string
}

export function SkillInput({ skills, onSkillsChange, token }: SkillInputProps) {
  const [newSkill, setNewSkill] = useState("")
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced" | "expert">("intermediate")
  const [loading, setLoading] = useState(false)

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newSkill.trim()) {
      toast.error("Please enter a skill name")
      return
    }

    if (skills.some((s) => s.name.toLowerCase() === newSkill.toLowerCase())) {
      toast.error("Skill already added")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/users/skills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newSkill, level }),
      })

      if (!response.ok) {
        throw new Error("Failed to add skill")
      }

      const data = await response.json()
      onSkillsChange(data.skills)
      setNewSkill("")
      setLevel("intermediate")
      toast.success("Skill added successfully")
    } catch (error) {
      toast.error("Failed to add skill")
      console.error("[v0] Add skill error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveSkill = async (skillName: string) => {
    setLoading(true)
    try {
      const response = await fetch("/api/users/skills", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ skillName }),
      })

      if (!response.ok) {
        throw new Error("Failed to remove skill")
      }

      const data = await response.json()
      onSkillsChange(data.skills)
      toast.success("Skill removed")
    } catch (error) {
      toast.error("Failed to remove skill")
      console.error("[v0] Remove skill error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddSkill} className="flex gap-2">
        <Input
          placeholder="Add a skill (e.g., React, Python)"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          disabled={loading}
        />
        <Select value={level} onValueChange={(v: any) => setLevel(v)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
            <SelectItem value="expert">Expert</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
          {loading ? "Adding..." : "Add"}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <Badge key={skill.name} variant="secondary" className="flex items-center gap-2 px-3 py-1">
            <span>
              {skill.name} · {skill.level}
            </span>
            <button onClick={() => handleRemoveSkill(skill.name)} className="hover:text-destructive">
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  )
}

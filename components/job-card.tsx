"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MapPin, DollarSign } from "lucide-react"
import Link from "next/link"

interface JobCardProps {
  id: string
  title: string
  company: string
  location: string
  description: string
  skills: string[]
  jobType: string
  salary?: { min?: number; max?: number }
  matchScore?: number
}

export function JobCard({
  id,
  title,
  company,
  location,
  description,
  skills,
  jobType,
  salary,
  matchScore,
}: JobCardProps) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow border-border">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{company}</p>
          </div>
          {matchScore !== undefined && (
            <div className="flex flex-col items-center gap-1">
              <div className="text-2xl font-bold text-primary">{matchScore}%</div>
              <span className="text-xs text-muted-foreground">Match</span>
            </div>
          )}
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {location}
          </div>
          <Badge variant="secondary" className="text-xs">
            {jobType}
          </Badge>
          {salary?.min && (
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              {salary.min.toLocaleString()}-{salary.max?.toLocaleString()}
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-foreground line-clamp-2">{description}</p>

        {/* Skills */}
        <div className="flex flex-wrap gap-2">
          {skills.slice(0, 3).map((skill) => (
            <Badge key={skill} variant="outline" className="text-xs">
              {skill}
            </Badge>
          ))}
          {skills.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{skills.length - 3} more
            </Badge>
          )}
        </div>

        {/* CTA */}
        <div className="flex gap-2 pt-2">
          <Link href={`/jobs/${id}`} className="flex-1">
            <Button variant="outline" className="w-full bg-transparent">
              View Details
            </Button>
          </Link>
          <Button className="bg-primary hover:bg-primary/90">Apply Now</Button>
        </div>
      </div>
    </Card>
  )
}

"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { JobCard } from "@/components/job-card"
import { Briefcase, Search, Sparkles, LogOut } from "lucide-react"
import { toast } from "sonner"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"recommendations" | "search">("recommendations")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch user")
        }

        const data = await response.json()
        setUser(data.user)

        // Fetch recommendations
        const recsResponse = await fetch("/api/jobs/recommendations", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (recsResponse.ok) {
          const recsData = await recsResponse.json()
          setRecommendations(recsData.recommendations || [])
        }
      } catch (error) {
        console.error("[v0] Fetch error:", error)
        toast.error("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [router])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      toast.error("Please enter a search query")
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/jobs/search?q=${encodeURIComponent(searchQuery)}&limit=10`)
      const data = await response.json()
      setJobs(data.data || [])
      setActiveTab("search")
    } catch (error) {
      toast.error("Search failed")
      console.error("[v0] Search error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <Briefcase className="w-12 h-12 text-primary mx-auto animate-pulse" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">CareerMatch</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Welcome, {user?.firstName} {user?.lastName}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-destructive hover:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2">
            <Input
              placeholder="Search jobs by title, company, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" className="bg-primary hover:bg-primary/90">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </form>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab("recommendations")}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === "recommendations"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="w-4 h-4 inline mr-2" />
            Recommended For You
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === "search"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Search className="w-4 h-4 inline mr-2" />
            Search Results
          </button>
        </div>

        {/* Content */}
        {activeTab === "recommendations" ? (
          <div className="space-y-6">
            {user?.skills && user.skills.length === 0 ? (
              <Card className="p-8 text-center space-y-4">
                <p className="text-muted-foreground">
                  No recommendations yet. Add your skills to get personalized job matches!
                </p>
                <Button asChild className="bg-primary hover:bg-primary/90">
                  <a href="/profile">Add Skills</a>
                </Button>
              </Card>
            ) : recommendations.length > 0 ? (
              recommendations.map((job) => <JobCard key={job.jobId} {...job} id={job.jobId} />)
            ) : (
              <Card className="p-8 text-center text-muted-foreground">No recommendations available at this time.</Card>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.length > 0 ? (
              jobs.map((job) => <JobCard key={job._id} {...job} id={job._id} />)
            ) : searchQuery ? (
              <Card className="p-8 text-center text-muted-foreground">No jobs found matching your search.</Card>
            ) : (
              <Card className="p-8 text-center text-muted-foreground">Search for jobs to get started.</Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

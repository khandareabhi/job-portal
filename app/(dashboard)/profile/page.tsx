"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SkillInput } from "@/components/skill-input"
import { Briefcase, LogOut } from "lucide-react"
import { toast } from "sonner"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchUser = async () => {
      try {
        const response = await fetch("/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch user")
        }

        const data = await response.json()
        setUser(data.user)
      } catch (error) {
        console.error("[v0] Fetch error:", error)
        toast.error("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/")
  }

  const handleUpdateProfile = async () => {
    const token = localStorage.getItem("token")
    if (!token || !user) return

    setUpdating(true)
    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          profile: user.profile,
          preferences: user.preferences,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update profile")
      }

      toast.success("Profile updated successfully")
    } catch (error) {
      toast.error("Failed to update profile")
      console.error("[v0] Update error:", error)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const token = localStorage.getItem("token") || ""

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">CareerMatch</span>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <a href="/dashboard">Back to Dashboard</a>
            </Button>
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
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* Profile Section */}
          <Card className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Profile Information</h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input value={user.firstName} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input value={user.lastName} disabled className="bg-muted" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user.email} disabled className="bg-muted" />
            </div>

            <div className="space-y-2">
              <Label>Bio</Label>
              <textarea
                className="w-full p-2 rounded border border-border bg-background"
                rows={4}
                placeholder="Tell us about yourself..."
                value={user.profile?.bio || ""}
                onChange={(e) => setUser({ ...user, profile: { ...user.profile, bio: e.target.value } })}
              />
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                placeholder="City, Country"
                value={user.profile?.location || ""}
                onChange={(e) => setUser({ ...user, profile: { ...user.profile, location: e.target.value } })}
              />
            </div>
          </Card>

          {/* Skills Section */}
          <Card className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Your Skills</h2>
            <SkillInput
              skills={user.skills || []}
              onSkillsChange={(skills) => setUser({ ...user, skills })}
              token={token}
            />
          </Card>

          {/* Job Preferences Section */}
          <Card className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Job Preferences</h2>

            <div className="space-y-2">
              <Label>Preferred Job Types</Label>
              <div className="flex flex-wrap gap-2">
                {["full-time", "part-time", "contract", "internship"].map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      const currentTypes = user.preferences?.jobTypes || []
                      const updated = currentTypes.includes(type)
                        ? currentTypes.filter((t: string) => t !== type)
                        : [...currentTypes, type]
                      setUser({ ...user, preferences: { ...user.preferences, jobTypes: updated } })
                    }}
                    className={`px-4 py-2 rounded border transition-colors ${
                      user.preferences?.jobTypes?.includes(type)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preferred Location</Label>
              <Input
                placeholder="e.g., Remote, New York, US"
                value={user.preferences?.location || ""}
                onChange={(e) => setUser({ ...user, preferences: { ...user.preferences, location: e.target.value } })}
              />
            </div>

            <div className="space-y-2">
              <Label>Expected Salary Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Minimum"
                  value={user.preferences?.salaryRange?.min || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      preferences: {
                        ...user.preferences,
                        salaryRange: { ...user.preferences?.salaryRange, min: Number(e.target.value) },
                      },
                    })
                  }
                />
                <Input
                  type="number"
                  placeholder="Maximum"
                  value={user.preferences?.salaryRange?.max || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      preferences: {
                        ...user.preferences,
                        salaryRange: { ...user.preferences?.salaryRange, max: Number(e.target.value) },
                      },
                    })
                  }
                />
              </div>
            </div>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleUpdateProfile}
            disabled={updating}
            className="w-full bg-primary hover:bg-primary/90 h-10"
          >
            {updating ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </main>
    </div>
  )
}

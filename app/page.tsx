"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Briefcase, Sparkles, BarChart3, Users } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Briefcase className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold">CareerMatch</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary-dark">Sign Up</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6 py-20 text-center">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary">AI-Powered Job Matching</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight">Find Your Perfect Job Match</h1>

          <p className="text-lg text-muted leading-relaxed">
            Powered by advanced AI algorithms that analyze your skills and match you with the perfect opportunities. Get
            personalized recommendations that fit your career goals.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/register">
              <Button size="lg" className="bg-primary hover:bg-primary-dark w-full sm:w-auto">
                Get Started Free
              </Button>
            </Link>
            <Link href="/about">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose CareerMatch?</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <Sparkles className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">AI-Powered Matching</h3>
              <p className="text-muted text-sm">
                Advanced algorithms analyze your profile and find the best matching opportunities.
              </p>
            </div>

            <div className="p-6 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <BarChart3 className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Skill Analytics</h3>
              <p className="text-muted text-sm">
                Detailed insights into your skill match percentage and areas for improvement.
              </p>
            </div>

            <div className="p-6 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <Users className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Multi-Source Jobs</h3>
              <p className="text-muted text-sm">Access thousands of jobs from multiple platforms in one place.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 border-t border-border">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Find Your Next Opportunity?</h2>
          <p className="text-muted text-lg">Join thousands of professionals discovering their perfect career match.</p>
          <Link href="/register">
            <Button size="lg" className="bg-primary hover:bg-primary-dark">
              Create Your Profile Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8 text-center text-muted text-sm">
        <p>&copy; 2026 CareerMatch. All rights reserved.</p>
      </footer>
    </div>
  )
}

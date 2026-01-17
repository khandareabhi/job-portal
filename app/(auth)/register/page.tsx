import { AuthForm } from "@/components/auth-form"
import Link from "next/link"

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-background via-background to-secondary">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Create Your Profile</h1>
          <p className="text-muted">Join CareerMatch and find your perfect job</p>
        </div>

        <div className="p-6 rounded-lg border border-border bg-secondary/30 backdrop-blur">
          <AuthForm type="register" />
        </div>

        <div className="text-center text-muted text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  )
}

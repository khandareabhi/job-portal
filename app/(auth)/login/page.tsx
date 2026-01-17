import { AuthForm } from "@/components/auth-form"
import Link from "next/link"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-background via-background to-secondary">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-muted">Sign in to your CareerMatch account</p>
        </div>

        <div className="p-6 rounded-lg border border-border bg-secondary/30 backdrop-blur">
          <AuthForm type="login" />
        </div>

        <div className="text-center text-muted text-sm">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Sign up here
          </Link>
        </div>
      </div>
    </div>
  )
}

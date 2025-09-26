import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Users, BookOpen } from "lucide-react"
import Link from "next/link"

export default function LoginSelection() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">MentorLink</h1>
              <p className="text-sm text-gray-600">Kongu Engineering College</p>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-gray-600">Choose your role to access the platform</p>
        </div>

        {/* Login Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Faculty/Mentor Login */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl">Faculty Login</CardTitle>
              <CardDescription>Access mentor dashboard to manage students and assign tasks</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full bg-blue-600 hover:bg-blue-700" size="lg" asChild>
                <Link href="/mentor/login">Login as Faculty</Link>
              </Button>
              <div className="text-center mt-4">
                <Link href="/mentor/signup" className="text-sm text-blue-600 hover:underline">
                  New faculty? Register here
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Student/Mentee Login */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-xl">Student Login</CardTitle>
              <CardDescription>Access your dashboard to view tasks and submit assignments</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full bg-green-600 hover:bg-green-700" size="lg" asChild>
                <Link href="/mentee/login">Login as Student</Link>
              </Button>
              <div className="text-center mt-4">
                <Link href="/mentee/signup" className="text-sm text-green-600 hover:underline">
                  New student? Register here
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Links */}
        <div className="text-center mt-12 space-y-4">
          <div className="flex justify-center gap-6 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              ← Back to Home
            </Link>
            <Link href="#" className="hover:text-blue-600 transition-colors">
              Forgot Password?
            </Link>
            <Link href="#" className="hover:text-blue-600 transition-colors">
              Help & Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

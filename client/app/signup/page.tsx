import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Users, BookOpen, UserPlus } from "lucide-react"
import Link from "next/link"

export default function SignupSelection() {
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Join MentorLink</h2>
          <p className="text-gray-600">Create your account to get started with the mentorship program</p>
        </div>

        {/* Registration Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Faculty Registration */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl">Faculty Registration</CardTitle>
              <CardDescription>
                Register as a faculty member to mentor students and manage academic tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 mb-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  <span>Manage mentee groups</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  <span>Assign and track tasks</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  <span>Generate progress reports</span>
                </div>
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700" size="lg" asChild>
                <Link href="/mentor/signup">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register as Faculty
                </Link>
              </Button>
              <div className="text-center mt-4">
                <Link href="/mentor/login" className="text-sm text-blue-600 hover:underline">
                  Already registered? Login here
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Student Registration */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-xl">Student Registration</CardTitle>
              <CardDescription>
                Register as a student to connect with mentors and track your academic progress
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 mb-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                  <span>Connect with faculty mentors</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                  <span>Submit assignments online</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                  <span>Track academic progress</span>
                </div>
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700" size="lg" asChild>
                <Link href="/mentee/signup">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register as Student
                </Link>
              </Button>
              <div className="text-center mt-4">
                <Link href="/mentee/login" className="text-sm text-green-600 hover:underline">
                  Already registered? Login here
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <div className="text-center mt-12">
          <Card className="max-w-2xl mx-auto bg-gray-50 border-0">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Registration Requirements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <p className="font-medium text-blue-600 mb-1">For Faculty:</p>
                  <ul className="space-y-1">
                    <li>• Valid Staff ID</li>
                    <li>• College email address</li>
                    <li>• Department information</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-green-600 mb-1">For Students:</p>
                  <ul className="space-y-1">
                    <li>• Valid Registration Number</li>
                    <li>• College email address</li>
                    <li>• Academic year & section</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Links */}
        <div className="text-center mt-8 space-y-4">
          <div className="flex justify-center gap-6 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              ← Back to Home
            </Link>
            <Link href="/login" className="hover:text-blue-600 transition-colors">
              Already have an account?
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

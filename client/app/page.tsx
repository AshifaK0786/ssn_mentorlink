import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, BookOpen, Award, TrendingUp, ArrowRight, GraduationCap, UserCheck } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">MentorLink</span>
                <p className="text-xs text-gray-600">Kongu Engineering College</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <Link href="#about" className="text-gray-600 hover:text-blue-600 transition-colors">
                About Program
              </Link>
              <Link href="#features" className="text-gray-600 hover:text-blue-600 transition-colors">
                Features
              </Link>
              <Link href="#departments" className="text-gray-600 hover:text-blue-600 transition-colors">
                Departments
              </Link>
              <Link href="/best-mentors" className="text-gray-600 hover:text-blue-600 transition-colors">
                Find Best Mentor
              </Link>
              <Link href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors">
                Contact
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Button variant="ghost" className="text-gray-600" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-5xl">
          <Badge className="mb-6 bg-blue-100 text-blue-700 hover:bg-blue-100">
            🎓 Kongu Engineering College Official Mentorship Platform
          </Badge>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600">
              MentorLink
            </span>
            <br />
            Empowering Academic Excellence
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Connect students with faculty mentors through our comprehensive mentorship management system. Track
            progress, assign tasks, and foster academic growth in a structured digital environment.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-4" asChild>
              <Link href="/mentee/signup">
                <BookOpen className="w-5 h-5 mr-2" />
                Join as Student
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-green-300 text-green-600 hover:bg-green-50 text-lg px-8 py-4 bg-transparent"
              asChild
            >
              <Link href="/mentor/signup">
                <UserCheck className="w-5 h-5 mr-2" />
                Register as Faculty
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-purple-300 text-purple-600 hover:bg-purple-50 text-lg px-8 py-4 bg-transparent"
              asChild
            >
              <Link href="/hod/signup">
                <GraduationCap className="w-5 h-5 mr-2" />
                Register as HOD
              </Link>
            </Button>
          </div>

          {/* College Info */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500 mb-16">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-500" />
              AICTE Approved
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-500" />
              NBA Accredited
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-500" />
              NAAC A+ Grade
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4" id="about">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Mentorship Impact</h2>
            <p className="text-gray-600">Building stronger academic relationships through technology</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <Card className="text-center p-6 border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-7 h-7 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-blue-600 mb-2">200+</div>
                <div className="text-gray-600 font-medium">Faculty Mentors</div>
                <div className="text-sm text-gray-500 mt-1">Across all departments</div>
              </CardContent>
            </Card>

            <Card className="text-center p-6 border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-7 h-7 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-green-600 mb-2">3000+</div>
                <div className="text-gray-600 font-medium">Active Students</div>
                <div className="text-sm text-gray-500 mt-1">Enrolled in program</div>
              </CardContent>
            </Card>

            <Card className="text-center p-6 border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-7 h-7 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-purple-600 mb-2">15K+</div>
                <div className="text-gray-600 font-medium">Tasks Completed</div>
                <div className="text-sm text-gray-500 mt-1">This academic year</div>
              </CardContent>
            </Card>

            <Card className="text-center p-6 border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-7 h-7 text-orange-600" />
                </div>
                <div className="text-3xl font-bold text-orange-600 mb-2">98%</div>
                <div className="text-gray-600 font-medium">Success Rate</div>
                <div className="text-sm text-gray-500 mt-1">Student satisfaction</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white/40" id="features">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Platform Features</h2>
            <p className="text-xl text-gray-600">Everything you need for effective mentorship management</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* For Faculty Mentors */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Team Management</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• View assigned mentee groups</li>
                  <li>• Track individual student progress</li>
                  <li>• Assign tasks to teams or individuals</li>
                  <li>• Generate progress reports</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Task Assignment</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• Create and assign academic tasks</li>
                  <li>• Set deadlines and priorities</li>
                  <li>• Upload reference materials</li>
                  <li>• Review submitted documents</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Progress Analytics</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• Visual progress dashboards</li>
                  <li>• Performance comparison charts</li>
                  <li>• Completion rate tracking</li>
                  <li>• Export detailed reports</li>
                </ul>
              </CardContent>
            </Card>

            {/* For Students */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Task Management</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• View assigned tasks and deadlines</li>
                  <li>• Upload submission documents</li>
                  <li>• Track task completion status</li>
                  <li>• Receive mentor feedback</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <UserCheck className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Document Upload</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• Secure file upload system</li>
                  <li>• Multiple format support</li>
                  <li>• Submission history tracking</li>
                  <li>• Version control for resubmissions</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Academic Profile</h3>
                <ul className="text-gray-600 space-y-2 text-sm">
                  <li>• Personal academic dashboard</li>
                  <li>• Progress visualization</li>
                  <li>• Mentor contact information</li>
                  <li>• Achievement tracking</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section className="py-20 px-4" id="departments">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Participating Departments</h2>
            <p className="text-xl text-gray-600">MentorLink serves all engineering departments</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              "Computer Science & Engineering",
              "Electronics & Communication",
              "Mechanical Engineering",
              "Civil Engineering",
              "Electrical & Electronics",
              "Information Technology",
              "Automobile Engineering",
              "Biomedical Engineering",
            ].map((dept, index) => (
              <Card key={index} className="p-4 text-center hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="text-sm font-medium text-gray-700">{dept}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-4xl font-bold mb-6 text-white">Ready to Start Your Journey?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join the MentorLink community and experience structured academic mentorship at Kongu Engineering College.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4" asChild>
              <Link href="/signup">
                Register Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10 text-lg px-8 py-4 bg-transparent"
              asChild
            >
              <Link href="/login">Login to Dashboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4" id="contact">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">MentorLink</span>
              </div>
              <p className="text-gray-400 mb-4">Kongu Engineering College's official mentorship management platform.</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              <div className="text-gray-400 space-y-2">
                <p>Kongu Engineering College</p>
                <p>Perundurai, Erode - 638060</p>
                <p>Tamil Nadu, India</p>
                <p>Phone: +91-4294-226602</p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link href="/login" className="block text-gray-400 hover:text-white transition-colors">
                  Login Portal
                </Link>
                <Link href="/signup" className="block text-gray-400 hover:text-white transition-colors">
                  Registration
                </Link>
                <Link href="#" className="block text-gray-400 hover:text-white transition-colors">
                  Help & Support
                </Link>
                <Link href="#" className="block text-gray-400 hover:text-white transition-colors">
                  College Website
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2024 MentorLink - Kongu Engineering College. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

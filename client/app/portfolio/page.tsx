"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Search, Users, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function PortfolioDirectory() {
  const [students, setStudents] = useState<any[]>([])
  const [filteredStudents, setFilteredStudents] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [yearFilter, setYearFilter] = useState("all")
  const router = useRouter()

  useEffect(() => {
    // Load all students from localStorage
    const allStudents = JSON.parse(localStorage.getItem("all_students") || "[]")

    // If no students in all_students, try to get from mentor's students
    if (allStudents.length === 0) {
      const mentorData = localStorage.getItem("userData")
      if (mentorData) {
        const mentor = JSON.parse(mentorData)
        const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${mentor.mentorId}_students`) || "[]")
        setStudents(mentorStudents)
        setFilteredStudents(mentorStudents)
      }
    } else {
      setStudents(allStudents)
      setFilteredStudents(allStudents)
    }
  }, [])

  useEffect(() => {
    let filtered = students

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by department
    if (departmentFilter !== "all") {
      filtered = filtered.filter((student) => student.department === departmentFilter)
    }

    // Filter by year
    if (yearFilter !== "all") {
      filtered = filtered.filter((student) => student.year === yearFilter)
    }

    setFilteredStudents(filtered)
  }, [students, searchTerm, departmentFilter, yearFilter])

  const departments = [...new Set(students.map((s) => s.department))]
  const years = [...new Set(students.map((s) => s.year))]

  return (
    <div className="min-h-screen portfolio-bg">
      {/* Header */}
      <header className="portfolio-surface border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.back()} className="portfolio-text hover:bg-gray-800">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold portfolio-text">Student Portfolios</h1>
                <p className="portfolio-text-muted">Discover student achievements and projects</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 portfolio-text-muted" />
            <Input
              placeholder="Search by name, email, or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 portfolio-text placeholder:portfolio-text-muted"
            />
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-full md:w-48 bg-gray-800 border-gray-700 portfolio-text">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="portfolio-text">
                All Departments
              </SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept} className="portfolio-text">
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-full md:w-32 bg-gray-800 border-gray-700 portfolio-text">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="portfolio-text">
                All Years
              </SelectItem>
              {years.map((year) => (
                <SelectItem key={year} value={year} className="portfolio-text">
                  {year} Year
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        <div className="mb-6">
          <p className="portfolio-text-muted">
            Showing {filteredStudents.length} of {students.length} students
          </p>
        </div>

        {/* Student Grid */}
        {filteredStudents.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 portfolio-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold portfolio-text mb-2">No Students Found</h3>
            <p className="portfolio-text-muted">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.map((student) => {
              // Load student's achievements for stats
              const studentStats = JSON.parse(
                localStorage.getItem(`student_${student.email}_academic_stats`) || '{"achievements": []}',
              )
              const approvedAchievements = studentStats.achievements?.filter((a: any) => a.status === "approved") || []
              const totalPoints = approvedAchievements.reduce(
                (sum: number, achievement: any) => sum + achievement.points,
                0,
              )

              return (
                <Card
                  key={student.email}
                  className="portfolio-surface border-gray-700 hover:border-gray-600 transition-all duration-200 hover:shadow-lg"
                >
                  <CardContent className="p-6">
                    <div className="text-center mb-4">
                      <Avatar className="w-20 h-20 mx-auto mb-3 border-2 border-gray-700">
                        <AvatarImage src="/placeholder.svg?height=80&width=80" />
                        <AvatarFallback className="text-lg bg-gray-800 portfolio-text">
                          {student.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="text-lg font-semibold portfolio-text mb-1">{student.name}</h3>
                      <p className="portfolio-text-muted text-sm mb-2">{student.department}</p>
                      <Badge variant="outline" className="border-gray-600 portfolio-text-muted">
                        {student.year} Year
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="portfolio-text-muted">Roll Number</span>
                        <span className="portfolio-text font-mono">{student.rollNumber}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="portfolio-text-muted">Team ID</span>
                        <span className="portfolio-text">{student.teamId}</span>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-800 rounded-lg">
                      <div className="text-center">
                        <div className="text-lg font-bold portfolio-accent">{approvedAchievements.length}</div>
                        <div className="text-xs portfolio-text-muted">Achievements</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold portfolio-accent">{totalPoints}</div>
                        <div className="text-xs portfolio-text-muted">Points</div>
                      </div>
                    </div>

                    <Button
                      asChild
                      className="w-full bg-gray-800 hover:bg-gray-700 portfolio-text border border-gray-700"
                      variant="outline"
                    >
                      <Link href={`/portfolio/${student.email}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Portfolio
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

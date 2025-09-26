"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Search, ChevronDown, ChevronRight, User, Calendar, FileText, Users } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedRows, setExpandedRows] = useState<number[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const loadStudents = async () => {
      setIsLoading(true)
      setError("")
      try {
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) allKeys.push(key)
        }

        const studentKeys = allKeys.filter((key) => key.startsWith("mentee_signup_"))
        console.log("[v0] Found student keys:", studentKeys)

        const studentList = studentKeys
          .map((key, index) => {
            try {
              const studentDataString = localStorage.getItem(key)
              if (!studentDataString) return null

              const studentData = JSON.parse(studentDataString)

              let mentorName = "Unknown Mentor"
              if (studentData?.mentorId) {
                const allMentorKeys = allKeys.filter((k) => k.startsWith("mentor_signup_"))
                for (const mKey of allMentorKeys) {
                  try {
                    const mentorDataString = localStorage.getItem(mKey)
                    if (mentorDataString) {
                      const mentorData = JSON.parse(mentorDataString)
                      if (mentorData?.mentorId === studentData.mentorId) {
                        mentorName = mentorData?.fullName || "Unknown Mentor"
                        break
                      }
                    }
                  } catch (error) {
                    console.error(`Error parsing mentor data for ${mKey}:`, error)
                  }
                }
              }

              let submissions = []
              if (studentData?.email) {
                const submissionsKey = `student_${studentData.email}_submissions`
                try {
                  const submissionsData = localStorage.getItem(submissionsKey)
                  submissions = submissionsData ? JSON.parse(submissionsData) : []
                  if (!Array.isArray(submissions)) submissions = []
                } catch (error) {
                  console.error(`Error parsing submissions for ${submissionsKey}:`, error)
                  submissions = []
                }
              }

              let teamTasks = []
              if (studentData?.teamId) {
                const teamTasksKey = `team_${studentData.teamId}_tasks`
                try {
                  const teamTasksData = localStorage.getItem(teamTasksKey)
                  teamTasks = teamTasksData ? JSON.parse(teamTasksData) : []
                  if (!Array.isArray(teamTasks)) teamTasks = []
                } catch (error) {
                  console.error(`Error parsing team tasks for ${teamTasksKey}:`, error)
                  teamTasks = []
                }
              }

              const totalTasks = teamTasks.length || 1 // Avoid division by zero
              const completedTasks = submissions.length
              const progress = Math.round((completedTasks / totalTasks) * 100)

              // Determine status based on progress
              let status = "active"
              if (progress < 50) status = "behind"
              if (progress === 0) status = "inactive"

              return {
                id: index + 1,
                name: studentData?.name || "Unknown",
                rollNumber: studentData?.rollNumber || "N/A",
                teamId: studentData?.teamId || "N/A",
                mentor: mentorName,
                department: studentData?.department || "Not specified",
                year: studentData?.year ? `${studentData.year} Year` : "Not specified",
                progress: progress,
                tasksCompleted: completedTasks,
                totalTasks: totalTasks,
                status: status,
                submittedTasks: submissions.map((sub: any, subIndex: number) => ({
                  id: subIndex + 1,
                  title: `Task ${sub?.taskId || subIndex + 1}`,
                  submittedOn: sub?.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : "Unknown",
                  status: "approved", // Default status
                })),
              }
            } catch (error) {
              console.error(`Error parsing student data for ${key}:`, error)
              return null
            }
          })
          .filter(Boolean) // Remove null entries

        console.log("[v0] Loaded students:", studentList)
        setStudents(studentList)
      } catch (error) {
        setError("Could not load students.")
        setStudents([])
        console.error("Error loading students:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadStudents()
  }, [])

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.teamId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.mentor.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const toggleRowExpansion = (studentId: number) => {
    setExpandedRows((prev) => (prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700"
      case "behind":
        return "bg-red-100 text-red-700"
      case "inactive":
        return "bg-gray-100 text-gray-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "revision":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  if (isLoading) {
    return (
      <HODLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Monitoring</h1>
            <p className="text-gray-600">Loading student data...</p>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </HODLayout>
    )
  }

  return (
    <HODLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Monitoring</h1>
          <p className="text-gray-600">Track student progress and task submissions</p>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by name, roll number, team ID, or mentor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Student Progress ({filteredStudents.length})</CardTitle>
            <CardDescription>Monitor student progress and task completion status</CardDescription>
          </CardHeader>
          <CardContent>
            {error && <div className="text-red-500 text-center py-4">{error}</div>}
            {filteredStudents.length === 0 && !isLoading && !error && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Students Found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm ? "No students match your search criteria." : "No students have registered yet."}
                </p>
                <p className="text-sm text-gray-400">Students will appear here when they register with mentor IDs.</p>
              </div>
            )}
            {filteredStudents.length > 0 && (
              <div className="space-y-4">
                {filteredStudents.map((student) => (
                  <div key={student.id} className="border rounded-lg">
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <div
                          className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer"
                          onClick={() => toggleRowExpansion(student.id)}
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div className="flex items-center gap-2">
                              {expandedRows.includes(student.id) ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                              <User className="w-5 h-5 text-gray-400" />
                            </div>

                            <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
                              <div>
                                <p className="font-medium">{student.name}</p>
                                <p className="text-sm text-gray-500">{student.rollNumber}</p>
                              </div>

                              <div>
                                <p className="text-sm font-medium">Team: {student.teamId}</p>
                                <p className="text-sm text-gray-500">{student.mentor}</p>
                              </div>

                              <div>
                                <p className="text-sm">{student.department}</p>
                                <p className="text-sm text-gray-500">{student.year}</p>
                              </div>

                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-medium">{student.progress}%</span>
                                  <Badge className={getStatusColor(student.status)}>{student.status}</Badge>
                                </div>
                                <Progress value={student.progress} className="h-2" />
                              </div>

                              <div>
                                <p className="text-sm font-medium">
                                  {student.tasksCompleted}/{student.totalTasks} Tasks
                                </p>
                                <p className="text-sm text-gray-500">Completed</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="border-t bg-gray-50 p-4">
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Submitted Tasks
                          </h4>
                          {student.submittedTasks.length === 0 ? (
                            <div className="text-center py-6">
                              <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                              <p className="text-sm text-gray-500">No task submissions yet</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {student.submittedTasks.map((task: any) => (
                                <div
                                  key={task.id}
                                  className="flex items-center justify-between p-3 bg-white rounded border"
                                >
                                  <div>
                                    <p className="font-medium text-sm">{task.title}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Calendar className="w-3 h-3 text-gray-400" />
                                      <span className="text-xs text-gray-500">Submitted on {task.submittedOn}</span>
                                    </div>
                                  </div>
                                  <Badge className={getTaskStatusColor(task.status)}>{task.status}</Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HODLayout>
  )
}

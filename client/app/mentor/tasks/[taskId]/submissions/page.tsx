"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeft, Download, Check, X, FileText, Calendar, User } from "lucide-react"

export default function TaskSubmissionsPage() {
  const params = useParams()
  const router = useRouter()
  const [task, setTask] = useState<any>(null)
  const [submissions, setSubmissions] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [mentorData, setMentorData] = useState<any>(null)
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "mentor" || !data) {
      router.push("/mentor/login")
      return
    }

    const mentor = JSON.parse(data)
    setMentorData(mentor)

    // Load task details
    const taskId = params.taskId as string
    const allTasks = JSON.parse(localStorage.getItem(`mentor_${mentor.email}_tasks`) || "[]")
    const currentTask = allTasks.find((t: any) => t.id.toString() === taskId)

    if (currentTask) {
      setTask(currentTask)

      // Load submissions for this task
      const allSubmissions: any[] = []
      const taskStudents: any[] = []

      // Get students assigned to this task
      if (currentTask.assignedTo) {
        currentTask.assignedTo.forEach((studentEmail: string) => {
          // Load student data
          const studentData = localStorage.getItem(`student_${studentEmail}`)
          if (studentData) {
            const student = JSON.parse(studentData)
            taskStudents.push(student)

            // Load student submissions
            const studentSubmissions = JSON.parse(localStorage.getItem(`student_${studentEmail}_submissions`) || "[]")
            const taskSubmissions = studentSubmissions.filter((sub: any) => sub.taskId === taskId)

            taskSubmissions.forEach((submission: any) => {
              allSubmissions.push({
                ...submission,
                studentEmail,
                studentName: student.name,
                studentData: student,
              })
            })
          }
        })
      }

      setStudents(taskStudents)
      setSubmissions(allSubmissions)
    }
  }, [params.taskId, router])

  const handleAcceptDay = (submissionId: number, date: string, studentEmail: string) => {
    // Update submission status
    const studentSubmissions = JSON.parse(localStorage.getItem(`student_${studentEmail}_submissions`) || "[]")
    const updatedSubmissions = studentSubmissions.map((sub: any) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          dayReportsStatus: {
            ...sub.dayReportsStatus,
            [date]: "accept",
          },
        }
      }
      return sub
    })

    localStorage.setItem(`student_${studentEmail}_submissions`, JSON.stringify(updatedSubmissions))

    // Check if all days are accepted
    const submission = updatedSubmissions.find((sub: any) => sub.id === submissionId)
    if (submission) {
      const allDates = Object.keys(submission.dayReports)
      const allAccepted = allDates.every((date) => submission.dayReportsStatus[date] === "accept")

      if (allAccepted) {
        // Mark task as completed
        const studentTasks = JSON.parse(localStorage.getItem(`student_${studentEmail}_tasks`) || "[]")
        const updatedTasks = studentTasks.map((task: any) =>
          task.id.toString() === params.taskId
            ? { ...task, status: "completed", completedAt: new Date().toISOString() }
            : task,
        )
        localStorage.setItem(`student_${studentEmail}_tasks`, JSON.stringify(updatedTasks))
      }
    }

    // Refresh submissions
    window.location.reload()
  }

  const handleRejectDay = (submissionId: number, date: string, studentEmail: string) => {
    const studentSubmissions = JSON.parse(localStorage.getItem(`student_${studentEmail}_submissions`) || "[]")
    const updatedSubmissions = studentSubmissions.map((sub: any) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          dayReportsStatus: {
            ...sub.dayReportsStatus,
            [date]: "reject",
          },
        }
      }
      return sub
    })

    localStorage.setItem(`student_${studentEmail}_submissions`, JSON.stringify(updatedSubmissions))

    // Refresh submissions
    window.location.reload()
  }

  const downloadFile = (fileName: string) => {
    // In a real app, this would download the actual file
    alert(`Downloading: ${fileName}`)
  }

  if (!task) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          router.back()
        }
      }}
    >
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()} className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <DialogTitle className="text-xl">{task.title} - Submissions</DialogTitle>
              <DialogDescription>Review and manage student submissions for this task</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Task Info */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span>{students.length} Student(s)</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <span>{submissions.length} Submission(s)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submissions */}
          {submissions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No Submissions Yet</h3>
                <p className="text-gray-500">Students haven't submitted their work for this task yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {submissions.map((submission) => (
                <Card key={submission.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src="/placeholder.svg?height=40&width=40" />
                          <AvatarFallback>
                            {submission.studentName
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">{submission.studentName}</CardTitle>
                          <CardDescription>{submission.studentEmail}</CardDescription>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                        <Badge variant={submission.status === "submitted" ? "default" : "secondary"}>
                          {submission.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Comments */}
                    {submission.comments && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-sm text-gray-700 mb-1">Student Comments:</h4>
                        <p className="text-sm text-gray-600">{submission.comments}</p>
                      </div>
                    )}

                    {/* Day-wise Reports */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Day-wise Progress Reports:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.keys(submission.dayReports || {}).map((date) => {
                          const files = submission.dayReports[date] || []
                          const status = submission.dayReportsStatus?.[date] || "pending"

                          return (
                            <Card key={date} className="p-4">
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h5 className="font-medium text-sm">{new Date(date).toLocaleDateString()}</h5>
                                    <p className="text-xs text-gray-500">{files.length} file(s)</p>
                                  </div>
                                  <Badge
                                    variant={
                                      status === "accept"
                                        ? "default"
                                        : status === "reject"
                                          ? "destructive"
                                          : "secondary"
                                    }
                                    className={
                                      status === "accept"
                                        ? "bg-green-100 text-green-800 border-green-200"
                                        : status === "reject"
                                          ? "bg-red-100 text-red-800 border-red-200"
                                          : "bg-yellow-100 text-yellow-800 border-yellow-200"
                                    }
                                  >
                                    {status === "accept" ? "Accepted" : status === "reject" ? "Rejected" : "Pending"}
                                  </Badge>
                                </div>

                                {/* Files */}
                                <div className="space-y-2">
                                  {files.map((fileName: string, fileIndex: number) => (
                                    <div
                                      key={fileIndex}
                                      className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded"
                                    >
                                      <span className="truncate flex-1">{fileName}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => downloadFile(fileName)}
                                        className="h-6 w-6 p-0"
                                      >
                                        <Download className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>

                                {/* Accept/Reject Buttons */}
                                {status === "pending" && (
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleAcceptDay(submission.id, date, submission.studentEmail)}
                                      className="flex-1 bg-green-600 hover:bg-green-700"
                                    >
                                      <Check className="w-3 h-3 mr-1" />
                                      Accept
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleRejectDay(submission.id, date, submission.studentEmail)}
                                      className="flex-1"
                                    >
                                      <X className="w-3 h-3 mr-1" />
                                      Reject
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </Card>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

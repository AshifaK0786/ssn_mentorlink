"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Users, ArrowLeft, Calendar, Clock, CheckCircle, FileText, Phone, Mail, GraduationCap, Eye } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Check, X, Download } from "lucide-react"

export default function TeamManagement() {
  const [userData, setUserData] = useState<any>(null)
  const [teamData, setTeamData] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    assignedTo: [] as string[],
    file: null as File | null,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const params = useParams()
  const teamId = params.teamId as string
  const [selectedTaskSubmissions, setSelectedTaskSubmissions] = useState<any[]>([])

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "mentor" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user)

    // Load team data
    const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_students`) || "[]")
    const teamStudents = mentorStudents.filter((student: any) => student.teamId === teamId)

    if (teamStudents.length === 0) {
      router.push("/mentor/dashboard")
      return
    }

    setTeamData({
      id: teamId,
      name: `Team ${teamId}`,
      students: teamStudents,
    })

    // Load tasks for this team
    const teamTasks = JSON.parse(localStorage.getItem(`team_${teamId}_tasks`) || "[]")
    setTasks(teamTasks)
  }, [router, teamId])

  const handleStudentSelection = (studentEmail: string, checked: boolean) => {
    if (checked) {
      setTaskForm({
        ...taskForm,
        assignedTo: [...taskForm.assignedTo, studentEmail],
      })
    } else {
      setTaskForm({
        ...taskForm,
        assignedTo: taskForm.assignedTo.filter((email) => email !== studentEmail),
      })
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setTaskForm({ ...taskForm, file })
  }

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.title || !taskForm.description || !taskForm.dueDate || taskForm.assignedTo.length === 0) {
      alert("Please fill in all required fields and select at least one student")
      return
    }

    setIsSubmitting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newTask = {
        id: Date.now(),
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate,
        assignedTo: taskForm.assignedTo,
        teamId: teamId,
        mentorId: userData.mentorId,
        status: "assigned",
        createdAt: new Date().toISOString(),
        file: taskForm.file ? taskForm.file.name : null,
      }

      // Save task to team tasks
      const updatedTasks = [...tasks, newTask]
      setTasks(updatedTasks)
      localStorage.setItem(`team_${teamId}_tasks`, JSON.stringify(updatedTasks))

      // Add task to each assigned student's task list
      taskForm.assignedTo.forEach((studentEmail) => {
        const studentTasks = JSON.parse(localStorage.getItem(`student_${studentEmail}_tasks`) || "[]")
        studentTasks.push(newTask)
        localStorage.setItem(`student_${studentEmail}_tasks`, JSON.stringify(studentTasks))

        // Create notification for student
        const studentNotifications = JSON.parse(localStorage.getItem(`student_${studentEmail}_notifications`) || "[]")
        studentNotifications.unshift({
          id: Date.now() + Math.random(),
          type: "task_assigned",
          message: `New task assigned: ${taskForm.title}`,
          time: new Date().toLocaleString(),
          taskId: newTask.id,
          read: false,
        })
        localStorage.setItem(`student_${studentEmail}_notifications`, JSON.stringify(studentNotifications))
      })

      // Reset form
      setTaskForm({
        title: "",
        description: "",
        dueDate: "",
        assignedTo: [],
        file: null,
      })

      alert("Task assigned successfully!")
    } catch (error) {
      alert("Failed to assign task. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!userData || !teamData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const assignedTasks = tasks.filter((task) => task.status === "assigned")
  const completedTasks = tasks.filter((task) => task.status === "completed")

  const loadTaskSubmissions = (taskId: number) => {
    const submissions: any[] = []
    teamData.students.forEach((student: any) => {
      const studentSubmissions = JSON.parse(localStorage.getItem(`student_${student.email}_submissions`) || "[]")
      const taskSubmission = studentSubmissions.find((sub: any) => sub.taskId === taskId.toString())
      if (taskSubmission) {
        submissions.push({
          ...taskSubmission,
          studentName: student.name,
          studentEmail: student.email,
        })
      }
    })
    setSelectedTaskSubmissions(submissions)
  }

  const handleDaySubmissionAction = (
    submissionId: number,
    studentEmail: string,
    date: string,
    action: "accept" | "reject",
  ) => {
    // Update submission status
    const studentSubmissions = JSON.parse(localStorage.getItem(`student_${studentEmail}_submissions`) || "[]")
    const updatedSubmissions = studentSubmissions.map((sub: any) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          dayReportsStatus: {
            ...sub.dayReportsStatus,
            [date]: action,
          },
        }
      }
      return sub
    })
    localStorage.setItem(`student_${studentEmail}_submissions`, JSON.stringify(updatedSubmissions))

    // Check if all days are accepted for this task
    const submission = updatedSubmissions.find((sub: any) => sub.id === submissionId)
    if (submission) {
      const allDaysAccepted = Object.values(submission.dayReportsStatus || {}).every(
        (status: any) => status === "accept",
      )
      const totalDays = Object.keys(submission.dayReports || {}).length
      const reviewedDays = Object.keys(submission.dayReportsStatus || {}).length

      if (allDaysAccepted && reviewedDays === totalDays) {
        // Move task to completed
        const studentTasks = JSON.parse(localStorage.getItem(`student_${studentEmail}_tasks`) || "[]")
        const updatedTasks = studentTasks.map((task: any) =>
          task.id.toString() === submission.taskId
            ? { ...task, status: "completed", completedAt: new Date().toISOString() }
            : task,
        )
        localStorage.setItem(`student_${studentEmail}_tasks`, JSON.stringify(updatedTasks))

        // Update team tasks
        const teamTasks = JSON.parse(localStorage.getItem(`team_${teamId}_tasks`) || "[]")
        const updatedTeamTasks = teamTasks.map((task: any) =>
          task.id.toString() === submission.taskId
            ? { ...task, status: "completed", completedAt: new Date().toISOString() }
            : task,
        )
        localStorage.setItem(`team_${teamId}_tasks`, JSON.stringify(updatedTeamTasks))
        setTasks(updatedTeamTasks)
      }
    }

    // Reload submissions
    loadTaskSubmissions(Number.parseInt(submission.taskId))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-purple-200">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/mentor/dashboard">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Team Management</h1>
                <p className="text-sm text-gray-600">{teamData.name}</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Welcome Mentor!</p>
              <p className="text-xs text-gray-600">{userData.name}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Team Header */}
        <div className="text-center mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-blue-200">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">{teamData.name}</h2>
            <p className="text-lg text-gray-600">{teamData.students.length} Team Members</p>
          </div>
        </div>

        {/* Team Members Overview */}
        <Card className="mb-8 bg-white/60 backdrop-blur-sm border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Team Members
            </CardTitle>
            <CardDescription>Detailed information about your team members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamData.students.map((student: any, index: number) => (
                <Card key={index} className="bg-white/80">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src="/placeholder.svg?height=48&width=48" />
                        <AvatarFallback>
                          {student.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-gray-900">{student.name}</h3>
                        <p className="text-sm text-gray-600">{student.rollNumber}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {student.year} Year - {student.section}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{student.email}</span>
                      </div>
                      {student.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{student.phone}</span>
                        </div>
                      )}
                      <div className="pt-2">
                        <Badge variant="outline" className="text-blue-600 border-blue-600">
                          {student.department}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Task Management Tabs */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-blue-200">
          <Tabs defaultValue="assign" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white/80">
              <TabsTrigger value="assign" className="data-[state=active]:bg-purple-200">
                Assign Task
              </TabsTrigger>
              <TabsTrigger value="assigned" className="data-[state=active]:bg-purple-200">
                Assigned Task ({assignedTasks.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-purple-200">
                Completed Task ({completedTasks.length})
              </TabsTrigger>
            </TabsList>

            {/* Assign Task Tab */}
            <TabsContent value="assign">
              <Card className="bg-white/80">
                <CardHeader>
                  <CardTitle>Schedule Task</CardTitle>
                  <CardDescription>Create and assign a new task to team members</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTaskSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="taskTitle">Task Title *</Label>
                        <Input
                          id="taskTitle"
                          placeholder="Enter task title"
                          value={taskForm.title}
                          onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dueDate">Due Date *</Label>
                        <Input
                          id="dueDate"
                          type="date"
                          value={taskForm.dueDate}
                          onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="taskDescription">Task Description *</Label>
                      <Textarea
                        id="taskDescription"
                        placeholder="Describe the task in detail"
                        value={taskForm.description}
                        onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                        rows={4}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="upload">Upload Reference File (Optional)</Label>
                      <Input id="upload" type="file" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.txt" />
                      {taskForm.file && <p className="text-sm text-green-600">Selected: {taskForm.file.name}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label>Assign To *</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {teamData.students.map((student: any, index: number) => (
                          <div key={index} className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                            <Checkbox
                              id={`student-${index}`}
                              checked={taskForm.assignedTo.includes(student.email)}
                              onCheckedChange={(checked) => handleStudentSelection(student.email, checked as boolean)}
                            />
                            <div className="flex items-center gap-2">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {student.name
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <label htmlFor={`student-${index}`} className="text-sm font-medium cursor-pointer">
                                  {student.name}
                                </label>
                                <p className="text-xs text-gray-500">{student.rollNumber}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {taskForm.assignedTo.length > 0 && (
                        <p className="text-sm text-green-600">Selected {taskForm.assignedTo.length} student(s)</p>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" className="bg-purple-600 hover:bg-purple-700 px-8" disabled={isSubmitting}>
                        {isSubmitting ? "Assigning..." : "Assign"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Assigned Tasks Tab */}
            <TabsContent value="assigned">
              <div className="space-y-4">
                {assignedTasks.length === 0 ? (
                  <Card className="bg-white/80">
                    <CardContent className="p-12 text-center">
                      <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">No Assigned Tasks</h3>
                      <p className="text-gray-500">Tasks you assign will appear here</p>
                    </CardContent>
                  </Card>
                ) : (
                  assignedTasks.map((task) => (
                    <Card key={task.id} className="bg-white/80">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                          </div>
                          <Badge variant="outline" className="text-orange-600 border-orange-600">
                            Assigned
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span>{task.assignedTo.length} student(s)</span>
                          </div>
                          {task.file && (
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span>{task.file}</span>
                            </div>
                          )}
                        </div>
                        <div className="mt-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Assigned to:</p>
                          <div className="flex flex-wrap gap-2">
                            {task.assignedTo.map((email: string) => {
                              const student = teamData.students.find((s: any) => s.email === email)
                              const studentSubmissions = JSON.parse(
                                localStorage.getItem(`student_${email}_submissions`) || "[]",
                              )
                              const taskSubmission = studentSubmissions.find(
                                (sub: any) => sub.taskId === task.id.toString(),
                              )

                              return (
                                <div key={email} className="flex items-center gap-2">
                                  <Badge variant="secondary">{student?.name || email}</Badge>
                                  {taskSubmission && (
                                    <Badge variant="outline" className="text-green-600 border-green-600">
                                      Submitted
                                    </Badge>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" onClick={() => loadTaskSubmissions(task.id)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Submissions
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Task Submissions: {task.title}</DialogTitle>
                                <DialogDescription>
                                  Review and approve day-wise submissions from students
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-6 mt-4">
                                {selectedTaskSubmissions.length === 0 ? (
                                  <div className="text-center py-8">
                                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500">No submissions yet</p>
                                  </div>
                                ) : (
                                  selectedTaskSubmissions.map((submission) => (
                                    <Card key={submission.id} className="p-4">
                                      <div className="mb-4">
                                        <h3 className="font-semibold text-lg">{submission.studentName}</h3>
                                        <p className="text-sm text-gray-600">
                                          Submitted: {new Date(submission.submittedAt).toLocaleString()}
                                        </p>
                                        {submission.comments && (
                                          <p className="text-sm text-gray-600 mt-1">
                                            <strong>Comments:</strong> {submission.comments}
                                          </p>
                                        )}
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {Object.entries(submission.dayReports || {}).map(([date, files]) => (
                                          <Card key={date} className="p-3 border">
                                            <div className="space-y-2">
                                              <div className="flex items-center justify-between">
                                                <h4 className="font-medium text-sm">
                                                  {new Date(date).toLocaleDateString()}
                                                </h4>
                                                <div className="flex gap-1">
                                                  {submission.dayReportsStatus?.[date] === "accept" ? (
                                                    <Badge className="bg-green-100 text-green-800 border-green-300">
                                                      Accepted
                                                    </Badge>
                                                  ) : submission.dayReportsStatus?.[date] === "reject" ? (
                                                    <Badge className="bg-red-100 text-red-800 border-red-300">
                                                      Rejected
                                                    </Badge>
                                                  ) : (
                                                    <>
                                                      <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-6 w-6 p-0 border-green-300 text-green-600 hover:bg-green-50 bg-transparent"
                                                        onClick={() =>
                                                          handleDaySubmissionAction(
                                                            submission.id,
                                                            submission.studentEmail,
                                                            date,
                                                            "accept",
                                                          )
                                                        }
                                                      >
                                                        <Check className="w-3 h-3" />
                                                      </Button>
                                                      <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-6 w-6 p-0 border-red-300 text-red-600 hover:bg-red-50 bg-transparent"
                                                        onClick={() =>
                                                          handleDaySubmissionAction(
                                                            submission.id,
                                                            submission.studentEmail,
                                                            date,
                                                            "reject",
                                                          )
                                                        }
                                                      >
                                                        <X className="w-3 h-3" />
                                                      </Button>
                                                    </>
                                                  )}
                                                </div>
                                              </div>
                                              <div className="space-y-1">
                                                {(files as string[]).map((fileName, index) => (
                                                  <div
                                                    key={index}
                                                    className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded"
                                                  >
                                                    <span className="truncate">{fileName}</span>
                                                    <Button
                                                      size="sm"
                                                      variant="ghost"
                                                      onClick={() => alert(`Downloading: ${fileName}`)}
                                                      className="h-5 w-5 p-0"
                                                    >
                                                      <Download className="w-3 h-3" />
                                                    </Button>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          </Card>
                                        ))}
                                      </div>
                                    </Card>
                                  ))
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Completed Tasks Tab */}
            <TabsContent value="completed">
              <div className="space-y-4">
                {completedTasks.length === 0 ? (
                  <Card className="bg-white/80">
                    <CardContent className="p-12 text-center">
                      <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">No Completed Tasks</h3>
                      <p className="text-gray-500">Completed tasks will appear here</p>
                    </CardContent>
                  </Card>
                ) : (
                  completedTasks.map((task) => (
                    <Card key={task.id} className="bg-white/80">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                          </div>
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            Completed
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span>{task.assignedTo.length} student(s)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Completed</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

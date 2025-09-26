"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BookOpen,
  CheckCircle,
  Clock,
  TrendingUp,
  FileText,
  Calendar,
  LogOut,
  GraduationCap,
  Home,
  X,
  Plus,
  Award,
  Users,
  Download,
  Star,
  Trophy,
  Target,
  BarChart3,
  MessageSquare,
  Lightbulb,
  Save,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Achievement {
  id: string
  type: "seminar" | "certification" | "club" | "internship" | "project" | "competition"
  title: string
  description: string
  date: string
  status: "pending" | "approved" | "rejected"
  documents?: string[]
  points: number
}

interface AcademicStats {
  gpa: number | null
  credits: number | null
  attendance: number | null
  semester: string
  achievements: Achievement[]
}

// Added interface for reflections
interface Reflection {
  id: string
  academicReflection: string
  mentorReflection: string
  goalsReflection: string
  challengesReflection: string
  createdAt: string
  academicStats: {
    gpa: number | null
    credits: number | null
    attendance: number | null
  }
  completedTasks: number
  totalPoints: number
}

export default function MenteeDashboard() {
  const [userData, setUserData] = useState<any>(null)
  const [mentorData, setMentorData] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [selectedTask, setSelectedTask] = useState("")
  const [comments, setComments] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [dayReports, setDayReports] = useState<{ [key: string]: File[] }>({})
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const router = useRouter()
  const [selectedTaskForDetails, setSelectedTaskForDetails] = useState<any>(null)

  const [academicStats, setAcademicStats] = useState<AcademicStats>({
    gpa: null,
    credits: null,
    attendance: null,
    semester: "Current Semester",
    achievements: [],
  })
  const [newAchievement, setNewAchievement] = useState<Partial<Achievement>>({
    type: "seminar",
    title: "",
    description: "",
    date: "",
    documents: [],
  })
  const [showAchievementForm, setShowAchievementForm] = useState(false)

  // Added state for reflection functionality
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [currentReflection, setCurrentReflection] = useState({
    academicReflection: "",
    mentorReflection: "",
    goalsReflection: "",
    challengesReflection: "",
  })
  const [isSavingReflection, setIsSavingReflection] = useState(false)

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "mentee" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user)

    const savedStats = localStorage.getItem(`student_${user.email}_academic_stats`)
    if (savedStats) {
      setAcademicStats(JSON.parse(savedStats))
    } else {
      // Initialize with null values - no defaults, everything mentor-controlled
      const emptyStats: AcademicStats = {
        gpa: null,
        credits: null,
        attendance: null,
        semester: "Current Semester",
        achievements: [],
      }
      setAcademicStats(emptyStats)
      localStorage.setItem(`student_${user.email}_academic_stats`, JSON.stringify(emptyStats))
    }

    // Load mentor data from backend using the student's mentor code
    if (user.mentorId) {
      (async () => {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'}/api/mentors/by-code/${encodeURIComponent(user.mentorId)}`)
          if (res.ok) {
            const mentor = await res.json()
            setMentorData(mentor)
            return
          }
        } catch (e) {
          console.warn('Mentor lookup failed, falling back to localStorage', e)
        }

        // Fallback to legacy localStorage lookup
        const mentorSignupData = localStorage.getItem(`mentor_signup_${user.mentorId}`)
        if (mentorSignupData) {
          try {
            const mentor = JSON.parse(mentorSignupData)
            setMentorData(mentor)
            return
          } catch {}
        }
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && key.startsWith('mentor_signup_')) {
            try {
              const data = JSON.parse(localStorage.getItem(key) || '{}')
              if (data.mentorId === user.mentorId) {
                setMentorData(data)
                return
              }
            } catch {}
          }
        }
      })()
    }

    // Load tasks assigned to this student
    const studentTasks = JSON.parse(localStorage.getItem(`student_${user.email}_tasks`) || "[]")
    setTasks(studentTasks)

    // Load notifications
    const studentNotifications = JSON.parse(localStorage.getItem(`student_${user.email}_notifications`) || "[]")
    setNotifications(studentNotifications)

    // Loading saved reflections
    if (user) {
      const savedReflections = JSON.parse(localStorage.getItem(`student_${user.email}_reflections`) || "[]")
      setReflections(savedReflections)
    }
  }, [router])

  useEffect(() => {
    if (userData) {
      const studentTasks = JSON.parse(localStorage.getItem(`student_${userData.email}_tasks`) || "[]")
      setTasks(studentTasks)
    }
  }, [userData])

  const handleLogout = () => {
    localStorage.removeItem("userRole")
    localStorage.removeItem("userData")
    router.push("/")
  }

  const handleScheduleTask = (taskId: number) => {
    const updatedTasks = tasks.map((task) => (task.id === taskId ? { ...task, status: "scheduled" } : task))
    setTasks(updatedTasks)
    localStorage.setItem(`student_${userData.email}_tasks`, JSON.stringify(updatedTasks))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setSelectedFiles(files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    setSelectedFiles(files)
  }

  const removeFile = (index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index))
  }

  const addDayReport = (date: string) => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".pdf"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        setDayReports((prev) => ({
          ...prev,
          [date]: [...(prev[date] || []), file],
        }))
      }
    }
    input.click()
  }

  const removeDayReport = (day: string, fileIndex: number) => {
    setDayReports((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== fileIndex),
    }))
  }

  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTask) {
      alert("Please select a task")
      return
    }

    setIsSubmitting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const submission = {
        id: Date.now(),
        taskId: selectedTask,
        files: selectedFiles.map((file) => file.name),
        dayReports: Object.keys(dayReports).reduce(
          (acc, day) => {
            acc[day] = dayReports[day].map((file) => file.name)
            return acc
          },
          {} as { [key: string]: string[] },
        ),
        dayReportsStatus: {}, // Initialize empty status object
        comments,
        submittedAt: new Date().toISOString(),
        status: "submitted",
      }

      // Store submission
      const submissions = JSON.parse(localStorage.getItem(`student_${userData.email}_submissions`) || "[]")
      submissions.push(submission)
      localStorage.setItem(`student_${userData.email}_submissions`, JSON.stringify(submissions))

      // Update task status
      const updatedTasks = tasks.map((task) =>
        task.id.toString() === selectedTask ? { ...task, status: "submitted" } : task,
      )
      setTasks(updatedTasks)
      localStorage.setItem(`student_${userData.email}_tasks`, JSON.stringify(updatedTasks))

      // Reset form
      setSelectedFiles([])
      setDayReports({})
      setSelectedTask("")
      setComments("")

      alert("Assignment submitted successfully!")
    } catch (error) {
      alert("Failed to submit assignment. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAchievementSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAchievement.title || !newAchievement.description || !newAchievement.date) {
      alert("Please fill in all required fields")
      return
    }

    const achievement: Achievement = {
      id: Date.now().toString(),
      type: newAchievement.type as Achievement["type"],
      title: newAchievement.title,
      description: newAchievement.description,
      date: newAchievement.date,
      status: "pending",
      documents: newAchievement.documents || [],
      points: getPointsForType(newAchievement.type as Achievement["type"]),
    }

    const updatedStats = {
      ...academicStats,
      achievements: [...academicStats.achievements, achievement],
    }

    setAcademicStats(updatedStats)
    localStorage.setItem(`student_${userData.email}_academic_stats`, JSON.stringify(updatedStats))

    // Reset form
    setNewAchievement({
      type: "seminar",
      title: "",
      description: "",
      date: "",
      documents: [],
    })
    setShowAchievementForm(false)
    alert("Achievement submitted for approval!")
  }

  const getPointsForType = (type: Achievement["type"]): number => {
    const pointsMap = {
      seminar: 10,
      certification: 25,
      club: 15,
      internship: 30,
      project: 20,
      competition: 35,
    }
    return pointsMap[type] || 10
  }

  const generatePortfolio = async () => {
    // Mock PDF generation - in real app would use jspdf
    const portfolioData = {
      student: userData,
      academicStats,
      achievements: academicStats.achievements.filter((a) => a.status === "approved"),
      tasks: tasks.filter((t) => t.status === "completed"),
    }

    // Simulate PDF generation
    const blob = new Blob([JSON.stringify(portfolioData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${userData.name}_Portfolio.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    alert("Portfolio downloaded! (In production, this would be a PDF)")
  }

  // Adding reflection save handler
  const handleSaveReflection = async () => {
    if (
      !currentReflection.academicReflection &&
      !currentReflection.mentorReflection &&
      !currentReflection.goalsReflection &&
      !currentReflection.challengesReflection
    ) {
      alert("Please write at least one reflection before saving.")
      return
    }

    setIsSavingReflection(true)

    try {
      const newReflection: Reflection = {
        id: Date.now().toString(),
        ...currentReflection,
        createdAt: new Date().toISOString(),
        academicStats: {
          gpa: academicStats.gpa,
          credits: academicStats.credits,
          attendance: academicStats.attendance,
        },
        completedTasks: completedTasks,
        totalPoints: totalPoints,
      }

      const updatedReflections = [newReflection, ...reflections]
      setReflections(updatedReflections)
      localStorage.setItem(`student_${userData.email}_reflections`, JSON.stringify(updatedReflections))

      // Reset form
      setCurrentReflection({
        academicReflection: "",
        mentorReflection: "",
        goalsReflection: "",
        challengesReflection: "",
      })

      alert("Reflection saved successfully!")
    } catch (error) {
      alert("Failed to save reflection. Please try again.")
    } finally {
      setIsSavingReflection(false)
    }
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const completedTasks = tasks.filter((task) => task.status === "completed").length
  const totalTasks = tasks.length
  const pendingTasks = tasks.filter((task) => task.status === "assigned").length
  const scheduledTasks = tasks.filter((task) => task.status === "scheduled").length
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  const approvedAchievements = academicStats.achievements.filter((a) => a.status === "approved")
  const totalPoints = approvedAchievements.reduce((sum, a) => sum + a.points, 0)
  const pendingAchievements = academicStats.achievements.filter((a) => a.status === "pending").length

  const selectedTaskData = tasks.find((task) => task.id.toString() === selectedTask)

  const getDatesUntilDue = (startDate: string, dueDate: string) => {
    if (!startDate || !dueDate) return []

    const dates = []
    const start = new Date(startDate)
    const end = new Date(dueDate)

    // Ensure we don't go beyond today for uploads
    const today = new Date()
    const actualEnd = end > today ? today : end

    for (let d = new Date(start); d <= actualEnd; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d).toISOString().split("T")[0])
    }

    return dates
  }

  const loadExistingSubmissions = (taskId: string) => {
    const submissions = JSON.parse(localStorage.getItem(`student_${userData.email}_submissions`) || "[]")
    const taskSubmission = submissions.find((sub: any) => sub.taskId === taskId)
    if (taskSubmission && taskSubmission.dayReports) {
      // Convert file names back to File objects (simulation)
      const existingReports: { [key: string]: File[] } = {}
      Object.keys(taskSubmission.dayReports).forEach((date) => {
        existingReports[date] = taskSubmission.dayReports[date].map(
          (fileName: string) => new File([], fileName, { type: "application/pdf" }),
        )
      })
      setDayReports(existingReports)
    }
  }

  const handleTaskSelection = (taskId: string) => {
    setSelectedTask(taskId)
    if (taskId && taskId !== "none") {
      loadExistingSubmissions(taskId)
    } else {
      setDayReports({})
    }
  }

  const removeUploadedFile = (date: string, fileIndex: number) => {
    setDayReports((prev) => ({
      ...prev,
      [date]: prev[date].filter((_, i) => i !== fileIndex),
    }))

    // Also remove from localStorage
    const submissions = JSON.parse(localStorage.getItem(`student_${userData.email}_submissions`) || "[]")
    const updatedSubmissions = submissions.map((sub: any) => {
      if (sub.taskId === selectedTask) {
        const updatedDayReports = { ...sub.dayReports }
        if (updatedDayReports[date]) {
          updatedDayReports[date].splice(fileIndex, 1)
          if (updatedDayReports[date].length === 0) {
            delete updatedDayReports[date]
          }
        }
        return { ...sub, dayReports: updatedDayReports }
      }
      return sub
    })
    localStorage.setItem(`student_${userData.email}_submissions`, JSON.stringify(updatedSubmissions))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MentorLink</h1>
                <p className="text-sm text-gray-600">Student Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{userData.name}</p>
                <p className="text-xs text-gray-600">
                  {userData.year} Year {userData.department}
                </p>
                {mentorData?.fullName ? (
                  <p className="text-xs text-blue-600">Mentor: {mentorData.fullName}</p>
                ) : userData?.mentorId ? (
                  <p className="text-xs text-blue-600">Mentor: {userData.mentorId}</p>
                ) : (
                  <p className="text-xs text-orange-600">No mentor assigned</p>
                )}
              </div>
              <Avatar>
                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                <AvatarFallback>
                  {userData.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">GPA</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {academicStats.gpa !== null ? academicStats.gpa.toFixed(1) : "N/A"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {academicStats.gpa !== null ? "Mentor Approved" : "Awaiting mentor input"}
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Credits</p>
                  <p className="text-3xl font-bold text-green-600">
                    {academicStats.credits !== null ? academicStats.credits : "N/A"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {academicStats.credits !== null ? "From approved achievements" : "No approved achievements"}
                  </p>
                </div>
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Attendance</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {academicStats.attendance !== null ? `${academicStats.attendance}%` : "N/A"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {academicStats.attendance !== null ? "Mentor tracked" : "No attendance data"}
                  </p>
                </div>
                <Users className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Achievement Points</p>
                  <p className="text-3xl font-bold text-purple-600">{totalPoints}</p>
                  <p className="text-xs text-gray-500">{approvedAchievements.length} approved by mentor</p>
                </div>
                <Trophy className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {totalTasks > 0 ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Overall Progress</CardTitle>
              <CardDescription>Your academic task completion progress (mentor evaluated)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Tasks Completed</span>
                  <span>
                    {completedTasks} of {totalTasks}
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Progress tracked by your mentor</span>
                  <span>{totalTasks - completedTasks} tasks remaining</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Overall Progress</CardTitle>
              <CardDescription>Your academic task completion progress (mentor evaluated)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  No tasks assigned yet. Your mentor will assign tasks and track your progress here.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="reflection">Reflection</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Academic Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Academic Performance
                  </CardTitle>
                  <CardDescription>All data controlled and approved by your mentor</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {academicStats.gpa !== null ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">GPA (Mentor Approved)</span>
                        <span className="text-lg font-bold text-blue-600">{academicStats.gpa}/10.0</span>
                      </div>
                      <Progress value={(academicStats.gpa / 10) * 100} className="h-2" />
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">GPA will be entered by your mentor</p>
                    </div>
                  )}

                  {academicStats.attendance !== null ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Attendance (Mentor Tracked)</span>
                        <span className="text-lg font-bold text-green-600">{academicStats.attendance}%</span>
                      </div>
                      <Progress value={academicStats.attendance} className="h-2" />
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">Attendance will be tracked by your mentor</p>
                    </div>
                  )}

                  <div className="pt-2 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Credits (From Approved Achievements)</span>
                      <span className="text-lg font-bold text-purple-600">
                        {academicStats.credits !== null ? `${academicStats.credits}` : "0"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Achievements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Recent Achievements
                  </CardTitle>
                  <CardDescription>Only mentor-approved achievements are shown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {approvedAchievements.slice(0, 3).map((achievement) => (
                      <div key={achievement.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{achievement.title}</p>
                          <p className="text-xs text-gray-500">{new Date(achievement.date).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          +{achievement.points} pts
                        </Badge>
                      </div>
                    ))}
                    {approvedAchievements.length === 0 && (
                      <div className="text-center py-4">
                        <Award className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">No mentor-approved achievements yet</p>
                        <p className="text-xs text-gray-400">Submit achievements for mentor approval</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Activity Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Activity Timeline
                </CardTitle>
                <CardDescription>Your recent academic activities and mentor approvals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {academicStats.achievements.slice(0, 5).map((achievement, index) => (
                    <div key={achievement.id} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            achievement.status === "approved"
                              ? "bg-green-500"
                              : achievement.status === "pending"
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                        />
                        {index < academicStats.achievements.length - 1 && <div className="w-px h-8 bg-gray-200 mt-2" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium">{achievement.title}</h4>
                          <Badge
                            variant={
                              achievement.status === "approved"
                                ? "default"
                                : achievement.status === "pending"
                                  ? "secondary"
                                  : "destructive"
                            }
                          >
                            {achievement.status === "approved"
                              ? "🟢 Approved"
                              : achievement.status === "pending"
                                ? "🟡 Pending"
                                : "🔴 Rejected"}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(achievement.date).toLocaleDateString()} • {achievement.type}
                        </p>
                      </div>
                    </div>
                  ))}
                  {academicStats.achievements.length === 0 && (
                    <div className="text-center py-8">
                      <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">
                        No activities yet. Start adding your achievements for mentor approval!
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <div className="bg-gradient-to-br from-purple-100 via-blue-50 to-purple-200 rounded-2xl p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Welcome Mentee!</h2>
                <Button className="bg-black hover:bg-gray-800 text-white rounded-full px-6" asChild>
                  <Link href="/">
                    <Home className="w-4 h-4 mr-2" />
                    Home
                  </Link>
                </Button>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6">
                <Tabs defaultValue="assigned" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-3 bg-white/80">
                    <TabsTrigger value="assigned" className="data-[state=active]:bg-purple-200">
                      Task Assigned
                    </TabsTrigger>
                    <TabsTrigger value="scheduled" className="data-[state=active]:bg-purple-200">
                      Scheduled Task
                    </TabsTrigger>
                    <TabsTrigger value="completed" className="data-[state=active]:bg-purple-200">
                      Completed Task
                    </TabsTrigger>
                  </TabsList>

                  {/* Task Assigned Tab */}
                  <TabsContent value="assigned">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">New Task Assigned</h3>
                      {tasks.filter((task) => task.status === "assigned").length === 0 ? (
                        <div className="text-center py-12">
                          <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No new tasks assigned</p>
                        </div>
                      ) : (
                        tasks
                          .filter((task) => task.status === "assigned")
                          .map((task) => (
                            <div
                              key={task.id}
                              className="bg-white/80 rounded-lg p-4 border border-gray-200 flex justify-between items-center"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-600">Mentor</span>
                                </div>
                                <p className="text-gray-900 font-medium">{task.title}</p>
                                <p className="text-sm text-gray-600">{task.description}</p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                  {task.file && <span>📎 {task.file}</span>}
                                </div>
                              </div>
                              <Button
                                className="bg-purple-200 hover:bg-purple-300 text-purple-800 rounded-full px-6"
                                onClick={() => handleScheduleTask(task.id)}
                              >
                                Schedule
                              </Button>
                            </div>
                          ))
                      )}
                    </div>
                  </TabsContent>

                  {/* Scheduled Task Tab */}
                  <TabsContent value="scheduled">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Scheduled Tasks</h3>
                      {tasks.filter((task) => task.status === "scheduled").length === 0 ? (
                        <div className="text-center py-12">
                          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No scheduled tasks</p>
                        </div>
                      ) : (
                        tasks
                          .filter((task) => task.status === "scheduled")
                          .map((task) => (
                            <div
                              key={task.id}
                              className="bg-white/80 rounded-lg p-4 border border-gray-200 flex justify-between items-center"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-600">Mentor</span>
                                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                                    Scheduled
                                  </Badge>
                                </div>
                                <p className="text-gray-900 font-medium">{task.title}</p>
                                <p className="text-sm text-gray-600">{task.description}</p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                  {task.file && <span>📎 {task.file}</span>}
                                </div>
                              </div>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" className="rounded-full px-6 bg-transparent">
                                    View Task Details
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>{task.title}</DialogTitle>
                                    <DialogDescription>Task assigned by your mentor</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-medium text-gray-900 mb-2">Description:</h4>
                                      <p className="text-gray-600">{task.description}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <h4 className="font-medium text-gray-900 mb-1">Due Date:</h4>
                                        <p className="text-gray-600">{new Date(task.dueDate).toLocaleDateString()}</p>
                                      </div>
                                      <div>
                                        <h4 className="font-medium text-gray-900 mb-1">Assigned Date:</h4>
                                        <p className="text-gray-600">{new Date(task.createdAt).toLocaleDateString()}</p>
                                      </div>
                                    </div>
                                    {task.file && (
                                      <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Reference Document:</h4>
                                        <Button
                                          variant="outline"
                                          className="flex items-center gap-2 bg-transparent"
                                          onClick={() => {
                                            alert(`Opening: ${task.file}`)
                                          }}
                                        >
                                          <FileText className="w-4 h-4" />
                                          {task.file}
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          ))
                      )}
                    </div>
                  </TabsContent>

                  {/* Completed Task Tab */}
                  <TabsContent value="completed">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Completed Tasks</h3>
                      {tasks.filter((task) => task.status === "completed").length === 0 ? (
                        <div className="text-center py-12">
                          <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No completed tasks yet</p>
                        </div>
                      ) : (
                        tasks
                          .filter((task) => task.status === "completed")
                          .map((task) => (
                            <div
                              key={task.id}
                              className="bg-white/80 rounded-lg p-4 border border-gray-200 flex justify-between items-center"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-600">Mentor</span>
                                  <Badge variant="outline" className="text-green-600 border-green-600">
                                    Completed
                                  </Badge>
                                </div>
                                <p className="text-gray-900 font-medium">{task.title}</p>
                                <p className="text-sm text-gray-600">{task.description}</p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span>
                                    Completed: {new Date(task.completedAt || task.dueDate).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <Button variant="outline" className="rounded-full px-6 bg-transparent">
                                View Details
                              </Button>
                            </div>
                          ))
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Achievements</h2>
                <p className="text-gray-600">Track your academic and extracurricular accomplishments</p>
              </div>
              <Button onClick={() => setShowAchievementForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Achievement
              </Button>
            </div>

            {/* Achievement Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{approvedAchievements.length}</p>
                  <p className="text-sm text-gray-600">Approved Achievements</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Star className="w-12 h-12 text-purple-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{totalPoints}</p>
                  <p className="text-sm text-gray-600">Total Points</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Clock className="w-12 h-12 text-orange-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{pendingAchievements}</p>
                  <p className="text-sm text-gray-600">Pending Approval</p>
                </CardContent>
              </Card>
            </div>

            {/* Achievement List */}
            <Card>
              <CardHeader>
                <CardTitle>Your Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {academicStats.achievements.map((achievement) => (
                    <div key={achievement.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            achievement.type === "seminar"
                              ? "bg-blue-100"
                              : achievement.type === "certification"
                                ? "bg-green-100"
                                : achievement.type === "club"
                                  ? "bg-purple-100"
                                  : achievement.type === "internship"
                                    ? "bg-orange-100"
                                    : achievement.type === "project"
                                      ? "bg-red-100"
                                      : "bg-yellow-100"
                          }`}
                        >
                          {achievement.type === "seminar" && <BookOpen className="w-6 h-6 text-blue-600" />}
                          {achievement.type === "certification" && <Award className="w-6 h-6 text-green-600" />}
                          {achievement.type === "club" && <Users className="w-6 h-6 text-purple-600" />}
                          {achievement.type === "internship" && <TrendingUp className="w-6 h-6 text-orange-600" />}
                          {achievement.type === "project" && <FileText className="w-6 h-6 text-red-600" />}
                          {achievement.type === "competition" && <Trophy className="w-6 h-6 text-yellow-600" />}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{achievement.title}</h3>
                          <p className="text-sm text-gray-600">{achievement.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(achievement.date).toLocaleDateString()} • {achievement.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            achievement.status === "approved"
                              ? "default"
                              : achievement.status === "pending"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {achievement.status}
                        </Badge>
                        <span className="text-sm font-medium text-gray-600">+{achievement.points} pts</span>
                      </div>
                    </div>
                  ))}
                  {academicStats.achievements.length === 0 && (
                    <div className="text-center py-12">
                      <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No achievements added yet</p>
                      <p className="text-sm text-gray-400">Start by adding your first achievement!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Achievement Form Dialog */}
            <Dialog open={showAchievementForm} onOpenChange={setShowAchievementForm}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Achievement</DialogTitle>
                  <DialogDescription>Add your academic or extracurricular achievements for approval</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAchievementSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Achievement Type *</Label>
                      <Select
                        value={newAchievement.type}
                        onValueChange={(value) =>
                          setNewAchievement({ ...newAchievement, type: value as Achievement["type"] })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="seminar">Seminar</SelectItem>
                          <SelectItem value="certification">Certification</SelectItem>
                          <SelectItem value="club">Club Activity</SelectItem>
                          <SelectItem value="internship">Internship</SelectItem>
                          <SelectItem value="project">Project</SelectItem>
                          <SelectItem value="competition">Competition</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={newAchievement.date}
                        onChange={(e) => setNewAchievement({ ...newAchievement, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., AWS Cloud Practitioner Certification"
                      value={newAchievement.title}
                      onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your achievement..."
                      value={newAchievement.description}
                      onChange={(e) => setNewAchievement({ ...newAchievement, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setShowAchievementForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                      Submit for Approval
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="portfolio" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Portfolio</h2>
                <p className="text-gray-600">Your comprehensive academic portfolio (mentor-approved data only)</p>
              </div>
              <Button onClick={generatePortfolio} className="bg-green-600 hover:bg-green-700">
                <Download className="w-4 h-4 mr-2" />
                Download Portfolio
              </Button>
            </div>

            {/* Portfolio Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Portfolio Preview</CardTitle>
                <CardDescription>Contains only mentor-approved and verified data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Student Info */}
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src="/placeholder.svg?height=64&width=64" />
                    <AvatarFallback className="text-lg">
                      {userData.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold">{userData.name}</h3>
                    <p className="text-gray-600">{userData.regNumber}</p>
                    <p className="text-gray-600">
                      {userData.year} Year, {userData.department}
                    </p>
                    <p className="text-sm text-gray-500">{userData.email}</p>
                    {mentorData && <p className="text-sm text-blue-600">Mentor: {mentorData.fullName}</p>}
                  </div>
                </div>

                {/* Academic Summary */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {academicStats.gpa !== null ? academicStats.gpa.toFixed(1) : "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">GPA (Mentor Approved)</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {academicStats.credits !== null ? academicStats.credits : "0"}
                    </p>
                    <p className="text-sm text-gray-600">Credits (Approved Achievements)</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{totalPoints}</p>
                    <p className="text-sm text-gray-600">Achievement Points</p>
                  </div>
                </div>

                {/* Verified Achievements Only */}
                <div>
                  <h4 className="text-lg font-semibold mb-3">Mentor-Verified Achievements</h4>
                  <div className="space-y-2">
                    {approvedAchievements.map((achievement) => (
                      <div key={achievement.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <p className="font-medium">{achievement.title}</p>
                          <p className="text-sm text-gray-600">
                            {achievement.type} • {new Date(achievement.date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="default">🟢 Approved (+{achievement.points} pts)</Badge>
                      </div>
                    ))}
                    {approvedAchievements.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No mentor-verified achievements yet</p>
                    )}
                  </div>
                </div>

                {/* Completed Tasks */}
                <div>
                  <h4 className="text-lg font-semibold mb-3">Completed Tasks</h4>
                  <div className="space-y-2">
                    {tasks
                      .filter((t) => t.status === "completed")
                      .map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">{task.title}</p>
                            <p className="text-sm text-gray-600">
                              Completed: {new Date(task.completedAt || task.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                      ))}
                    {tasks.filter((t) => t.status === "completed").length === 0 && (
                      <p className="text-gray-500 text-center py-4">No completed tasks yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Upload Submission</h2>

            <Card>
              <CardHeader>
                <CardTitle>Submit Your Work</CardTitle>
                <CardDescription>Upload documents for your assigned tasks</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmission} className="space-y-6">
                  {/* Task Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="task-select">Select Task *</Label>
                    <Select value={selectedTask} onValueChange={handleTaskSelection}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a task..." />
                      </SelectTrigger>
                      <SelectContent>
                        {tasks
                          .filter((task) => task.status === "assigned" || task.status === "scheduled")
                          .map((task) => (
                            <SelectItem key={task.id} value={task.id.toString()}>
                              {task.title} - Due: {new Date(task.dueDate).toLocaleDateString()}
                            </SelectItem>
                          ))}
                        {tasks.filter((task) => task.status === "assigned" || task.status === "scheduled").length ===
                          0 && (
                          <SelectItem value="none" disabled>
                            No tasks available for submission
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Reference Document from Mentor */}
                  {selectedTaskData && selectedTaskData.file && (
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-blue-900">Reference Document from Mentor</h4>
                            <p className="text-sm text-blue-700">{selectedTaskData.file}</p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="border-blue-300 text-blue-700 hover:bg-blue-100 bg-transparent"
                            onClick={() => {
                              // In a real app, this would download/open the file
                              alert(`Opening: ${selectedTaskData.file}`)
                            }}
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            View Document
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Day-wise Report Upload with actual dates */}
                  {selectedTask && (
                    <div className="space-y-4">
                      <Label>Day-wise Progress Reports (PDF only) *</Label>
                      <p className="text-sm text-gray-600">
                        Upload daily progress reports. You can upload for today and previous days.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {getDatesUntilDue(selectedTaskData?.createdAt, selectedTaskData?.dueDate).map((date, index) => {
                          const isToday = new Date(date).toDateString() === new Date().toDateString()
                          const isPast = new Date(date) < new Date()
                          const canUpload = isToday || isPast

                          return (
                            <Card key={date} className={`p-4 ${isToday ? "ring-2 ring-blue-500 bg-blue-50" : ""}`}>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h4 className={`font-medium text-sm ${isToday ? "text-blue-700" : ""}`}>
                                      Day {index + 1} {isToday ? "(Today)" : ""}
                                    </h4>
                                    <p className="text-xs text-gray-500">{new Date(date).toLocaleDateString()}</p>
                                  </div>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isToday ? "default" : "outline"}
                                    onClick={() => addDayReport(date)}
                                    disabled={!canUpload}
                                    className={isToday ? "bg-blue-600 hover:bg-blue-700" : ""}
                                  >
                                    <Plus className="w-4 h-4 mr-1" />
                                    Add PDF
                                  </Button>
                                </div>
                                {dayReports[date] && dayReports[date].length > 0 && (
                                  <div className="space-y-1">
                                    {dayReports[date].map((file, fileIndex) => (
                                      <div
                                        key={fileIndex}
                                        className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded border"
                                      >
                                        <span className="truncate flex-1 mr-2">{file.name}</span>
                                        <div className="flex gap-1">
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeUploadedFile(date, fileIndex)}
                                            className="text-red-600 hover:text-red-800 h-6 w-6 p-0"
                                            title="Remove file"
                                          >
                                            <X className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {!canUpload && (
                                  <p className="text-xs text-gray-400">
                                    Available on {new Date(date).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                            </Card>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Comments */}
                  <div className="space-y-2">
                    <Label htmlFor="comments">Comments (Optional)</Label>
                    <Textarea
                      id="comments"
                      placeholder="Add any comments about your submission..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={isSubmitting || !selectedTask}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Daily Reports"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reflection" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Academic Reflection</h2>
                <p className="text-gray-600">Reflect on your academic journey, mentor guidance, and personal growth</p>
              </div>
              <Button
                onClick={handleSaveReflection}
                className="bg-blue-600 hover:bg-blue-700"
                disabled={isSavingReflection}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSavingReflection ? "Saving..." : "Save Reflection"}
              </Button>
            </div>

            {/* Current Academic Stats Overview */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  Current Academic Overview
                </CardTitle>
                <CardDescription>Reflect on these current stats and your progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-white/60 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {academicStats.gpa !== null ? academicStats.gpa.toFixed(1) : "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">Current GPA</p>
                  </div>
                  <div className="text-center p-3 bg-white/60 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {academicStats.attendance !== null ? `${academicStats.attendance}%` : "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">Attendance</p>
                  </div>
                  <div className="text-center p-3 bg-white/60 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{totalPoints}</p>
                    <p className="text-sm text-gray-600">Achievement Points</p>
                  </div>
                  <div className="text-center p-3 bg-white/60 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">{completedTasks}</p>
                    <p className="text-sm text-gray-600">Completed Tasks</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reflection Form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Academic Performance Reflection
                  </CardTitle>
                  <CardDescription>Reflect on your GPA, attendance, and overall academic progress</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="How do you feel about your current academic performance? What are your strengths and areas for improvement? How has your GPA and attendance affected your learning journey?"
                    value={currentReflection.academicReflection}
                    onChange={(e) =>
                      setCurrentReflection({
                        ...currentReflection,
                        academicReflection: e.target.value,
                      })
                    }
                    rows={6}
                    className="resize-none"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-600" />
                    Mentor Relationship Reflection
                  </CardTitle>
                  <CardDescription>Reflect on your mentor's guidance and support</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder={`How has ${mentorData?.fullName || "your mentor"} helped you grow? What valuable advice or feedback have you received? How has the mentoring relationship impacted your academic journey?`}
                    value={currentReflection.mentorReflection}
                    onChange={(e) =>
                      setCurrentReflection({
                        ...currentReflection,
                        mentorReflection: e.target.value,
                      })
                    }
                    rows={6}
                    className="resize-none"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    Goals & Aspirations
                  </CardTitle>
                  <CardDescription>Reflect on your academic goals and future aspirations</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="What are your short-term and long-term academic goals? How do you plan to achieve them? What skills do you want to develop further?"
                    value={currentReflection.goalsReflection}
                    onChange={(e) =>
                      setCurrentReflection({
                        ...currentReflection,
                        goalsReflection: e.target.value,
                      })
                    }
                    rows={6}
                    className="resize-none"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-red-600" />
                    Challenges & Growth
                  </CardTitle>
                  <CardDescription>Reflect on challenges faced and personal growth</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="What challenges have you faced this semester? How did you overcome them? What have you learned about yourself through these experiences?"
                    value={currentReflection.challengesReflection}
                    onChange={(e) =>
                      setCurrentReflection({
                        ...currentReflection,
                        challengesReflection: e.target.value,
                      })
                    }
                    rows={6}
                    className="resize-none"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Previous Reflections */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Previous Reflections
                </CardTitle>
                <CardDescription>Your reflection journey over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {reflections.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No reflections yet</p>
                      <p className="text-sm text-gray-400">Start by writing your first reflection above</p>
                    </div>
                  ) : (
                    reflections.map((reflection) => (
                      <div key={reflection.id} className="border rounded-lg p-6 space-y-4">
                        <div className="flex justify-between items-start">
                          <h4 className="text-lg font-semibold text-gray-900">
                            Reflection from {new Date(reflection.createdAt).toLocaleDateString()}
                          </h4>
                          <div className="text-sm text-gray-500">
                            <p>
                              GPA:{" "}
                              {reflection.academicStats.gpa !== null ? reflection.academicStats.gpa.toFixed(1) : "N/A"}
                            </p>
                            <p>Tasks: {reflection.completedTasks}</p>
                            <p>Points: {reflection.totalPoints}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {reflection.academicReflection && (
                            <div>
                              <h5 className="font-medium text-blue-600 mb-2">Academic Performance</h5>
                              <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded">
                                {reflection.academicReflection}
                              </p>
                            </div>
                          )}

                          {reflection.mentorReflection && (
                            <div>
                              <h5 className="font-medium text-green-600 mb-2">Mentor Relationship</h5>
                              <p className="text-sm text-gray-700 bg-green-50 p-3 rounded">
                                {reflection.mentorReflection}
                              </p>
                            </div>
                          )}

                          {reflection.goalsReflection && (
                            <div>
                              <h5 className="font-medium text-yellow-600 mb-2">Goals & Aspirations</h5>
                              <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded">
                                {reflection.goalsReflection}
                              </p>
                            </div>
                          )}

                          {reflection.challengesReflection && (
                            <div>
                              <h5 className="font-medium text-red-600 mb-2">Challenges & Growth</h5>
                              <p className="text-sm text-gray-700 bg-red-50 p-3 rounded">
                                {reflection.challengesReflection}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab - Existing content with mentor info */}
          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>

            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your profile details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src="/placeholder.svg?height=80&width=80" />
                    <AvatarFallback className="text-lg">
                      {userData.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <Button variant="outline">Change Photo</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                    <p className="mt-1 text-sm text-gray-900">{userData.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Registration Number</label>
                    <p className="mt-1 text-sm text-gray-900">{userData.regNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{userData.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Department</label>
                    <p className="mt-1 text-sm text-gray-900">{userData.department}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Year & Section</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {userData.year} Year - Section {userData.section}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <Button>Edit Profile</Button>
                </div>
              </CardContent>
            </Card>

            {/* Mentor Information */}
            <Card>
              <CardHeader>
                <CardTitle>Assigned Mentor</CardTitle>
                <CardDescription>Your faculty mentor details</CardDescription>
              </CardHeader>
              <CardContent>
                {mentorData ? (
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src="/placeholder.svg?height=48&width=48" />
                      <AvatarFallback>
                        {mentorData.fullName
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-gray-900">{mentorData.fullName}</p>
                      <p className="text-sm text-gray-600">
                        {mentorData.designation}, {mentorData.department}
                      </p>
                      <p className="text-sm text-gray-600">{mentorData.email}</p>
                      {mentorData.phone && <p className="text-sm text-gray-600">{mentorData.phone}</p>}
                      {mentorData.officeLocation && (
                        <p className="text-sm text-gray-600">Office: {mentorData.officeLocation}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No mentor assigned yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

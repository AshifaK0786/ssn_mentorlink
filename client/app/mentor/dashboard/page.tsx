"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Users,
  Clock,
  Bell,
  FileText,
  LogOut,
  UserCheck,
  AlertTriangle,
  History,
  Search,
  Filter,
  ArrowUpDown,
  CheckSquare,
  X,
  MessageSquare,
  Calendar,
  ClipboardList,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"

interface Achievement {
  id: string
  type: "seminar" | "certification" | "club" | "internship" | "project" | "competition"
  title: string
  description: string
  date: string
  status: "pending" | "approved" | "rejected"
  documents?: string[]
  points: number
  studentEmail: string
  studentName: string
  submittedAt?: string
  reviewedAt?: string
  reviewedBy?: string
  feedback?: string
}

interface AttendanceRecord {
  id: string
  class: string
  subject: string
  date: string
  students: {
    email: string
    name: string
    rollNo: string
    present: boolean
  }[]
  totalPresent: number
  totalAbsent: number
  totalStudents: number
  createdBy: string
  createdAt: string
}

export default function MentorDashboard() {
  const [userData, setUserData] = useState<any>(null)
  const [students, setStudents] = useState<any[]>([
    { name: "agatheesh", team: "t100", email: "agatheesh@example.com", rollNo: "101", department: "CSE", year: "3", mentorId: "m1", designation: "Mentor" },
    { name: "john doe", team: "t101", email: "johndoe@example.com", rollNo: "102", department: "CSE", year: "3", mentorId: "m1", designation: "Mentor" },
    { name: "jane doe", team: "t102", email: "janedoe@example.com", rollNo: "103", department: "CSE", year: "3", mentorId: "m1", designation: "Mentor" },
  ])
  const [teams, setTeams] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [pendingAchievements, setPendingAchievements] = useState<Achievement[]>([])
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([])
  const [analytics, setAnalytics] = useState<any>({})

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [attendanceForm, setAttendanceForm] = useState({
    class: "",
    subject: "",
    date: new Date().toISOString().split("T")[0],
  })
  const [attendanceStudents, setAttendanceStudents] = useState<any[]>([])
  const [isAttendanceDialogOpen, setIsAttendanceDialogOpen] = useState(false)

  const [selectedAchievements, setSelectedAchievements] = useState<string[]>([])
  const [achievementFilter, setAchievementFilter] = useState<string>("all")
  const [achievementSearch, setAchievementSearch] = useState<string>("")
  const [sortBy, setSortBy] = useState<string>("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [feedbackDialog, setFeedbackDialog] = useState<{
    open: boolean
    achievement: Achievement | null
    action: "approve" | "reject" | null
  }>({
    open: false,
    achievement: null,
    action: null,
  })
  const [feedback, setFeedback] = useState<string>("")

  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "mentor" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user);

    // Load mentor's students from backend first; fallback to localStorage
    (async () => {
      try {
        if (user.mentorId) {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'}/api/users/mentees?mentorId=${encodeURIComponent(user.mentorId)}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token') || localStorage.getItem('authToken') || ''}`,
            },
            cache: 'no-store',
          })
          if (res.ok) {
            const mentees = await res.json()
            setStudents(mentees.map((mentee: any) => ({
              name: mentee.fullName,
              email: mentee.email,
              rollNo: mentee.rollNumber,
              department: mentee.department,
              year: mentee.year,
              mentorId: mentee.mentorId,
              teamId: mentee.teamId,
              team: mentee.teamId, // for consistency
            })))
          } else {
            const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_students`) || "[]")
            setStudents(mentorStudents)
          }
        }
      } catch (e) {
        const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_students`) || "[]")
        setStudents(mentorStudents)
      }
    })()

    const attendanceData = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_attendance`) || "[]")
    setAttendanceRecords(attendanceData)

    // Load notifications
    const mentorNotifications = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_notifications`) || "[]")
    setNotifications(mentorNotifications)
  }, [router])

  // Now, move all code that depends on students to a separate useEffect:
  useEffect(() => {
    if (!students.length) return

    // Load all submissions from students
    const allSubmissions: any[] = []
    students.forEach((student: any) => {
      const studentSubmissions = JSON.parse(localStorage.getItem(`student_${student.email}_submissions`) || "[]")
      allSubmissions.push(
        ...studentSubmissions.map((sub: any) => ({ ...sub, studentEmail: student.email, studentName: student.name })),
      )
    })
    setSubmissions(allSubmissions)

    const allPendingAchievements: Achievement[] = []
    const allStudentAchievements: Achievement[] = []

    students.forEach((student: any) => {
      const studentStats = JSON.parse(
        localStorage.getItem(`student_${student.email}_academic_stats`) || '{"achievements": []}',
      )
      const studentAchievements = studentStats.achievements.map((achievement: any) => ({
        ...achievement,
        studentEmail: student.email,
        studentName: student.name,
      }))

      allStudentAchievements.push(...studentAchievements)

      const pendingStudentAchievements = studentAchievements.filter(
        (achievement: any) => achievement.status === "pending",
      )
      allPendingAchievements.push(...pendingStudentAchievements)
    })

    setPendingAchievements(allPendingAchievements)
    setAllAchievements(allStudentAchievements)

    const analyticsData = calculateAnalytics(students, allSubmissions, allPendingAchievements)
    setAnalytics(analyticsData)

    // Group students by team ID
    const teamGroups = students.reduce((acc: any, student: any) => {
      if (!acc[student.teamId]) {
        acc[student.teamId] = []
      }
      acc[student.teamId].push(student)
      return acc
    }, {})

    // Load all tasks for each team and calculate active tasks
    const teamsList = Object.keys(teamGroups).map((teamId) => {
      const teamTasks = JSON.parse(localStorage.getItem(`team_${teamId}_tasks`) || "[]")
      const activeTasks = teamTasks.filter(
        (task: any) => task.status === "assigned" || task.status === "scheduled",
      ).length
      const completedTasks = teamTasks.filter((task: any) => task.status === "completed").length

      return {
        id: teamId,
        name: `Team ${teamId}`,
        students: teamGroups[teamId],
        studentCount: teamGroups[teamId].length,
        activeTasks: activeTasks,
        completedTasks: completedTasks,
      }
    })

    setTeams(teamsList)

    // Also load all tasks for the mentor
    const allTasks: any[] = []
    Object.keys(teamGroups).forEach((teamId) => {
      const teamTasks = JSON.parse(localStorage.getItem(`team_${teamId}_tasks`) || "[]")
      allTasks.push(...teamTasks)
    })
    setTasks(allTasks)
  }, [students])

  const handleAttendanceFormSubmit = () => {
    if (!attendanceForm.class || !attendanceForm.subject || !attendanceForm.date) {
      toast({
        title: "Missing Information",
        description: "Please fill in all attendance details.",
        variant: "destructive",
      })
      return
    }

    // Filter students by mentor ID
    const mentorStudents = students.map((student) => ({
      email: student.email,
      name: student.name,
      rollNo: student.rollNo || student.email.split("@")[0].toUpperCase(),
      present: false,
    }))

    setAttendanceStudents(mentorStudents)
    setIsAttendanceDialogOpen(true)
  }

  const handleMarkAllPresent = () => {
    setAttendanceStudents((prev) => prev.map((student) => ({ ...student, present: true })))
  }

  const handleMarkAllAbsent = () => {
    setAttendanceStudents((prev) => prev.map((student) => ({ ...student, present: false })))
  }

  const handleToggleAttendance = (studentEmail: string) => {
    setAttendanceStudents((prev) =>
      prev.map((student) => (student.email === studentEmail ? { ...student, present: !student.present } : student)),
    )
  }

  const handleSaveAttendance = () => {
    const totalPresent = attendanceStudents.filter((s) => s.present).length
    const totalAbsent = attendanceStudents.filter((s) => !s.present).length
    const totalStudents = attendanceStudents.length

    const newAttendanceRecord: AttendanceRecord = {
      id: Date.now().toString(),
      class: attendanceForm.class,
      subject: attendanceForm.subject,
      date: attendanceForm.date,
      students: attendanceStudents,
      totalPresent,
      totalAbsent,
      totalStudents,
      createdBy: userData.mentorId,
      createdAt: new Date().toISOString(),
    }

    const updatedRecords = [...attendanceRecords, newAttendanceRecord]
    setAttendanceRecords(updatedRecords)
    localStorage.setItem(`mentor_${userData.mentorId}_attendance`, JSON.stringify(updatedRecords))

    // Update individual student attendance records
    attendanceStudents.forEach((student) => {
      const studentAttendanceKey = `student_${student.email}_attendance`
      const existingAttendance = JSON.parse(localStorage.getItem(studentAttendanceKey) || "[]")

      const attendanceEntry = {
        id: newAttendanceRecord.id,
        class: attendanceForm.class,
        subject: attendanceForm.subject,
        date: attendanceForm.date,
        present: student.present,
        mentorId: userData.mentorId,
        recordedAt: new Date().toISOString(),
      }

      existingAttendance.push(attendanceEntry)
      localStorage.setItem(studentAttendanceKey, JSON.stringify(existingAttendance))
    })

    toast({
      title: "Attendance Saved",
      description: `Attendance recorded for ${totalStudents} students. ${totalPresent} present, ${totalAbsent} absent.`,
    })

    setIsAttendanceDialogOpen(false)
    setAttendanceForm({
      class: "",
      subject: "",
      date: new Date().toISOString().split("T")[0],
    })
    setAttendanceStudents([])
  }

  const calculateAnalytics = (students: any[], submissions: any[], achievements: Achievement[]) => {
    const totalStudents = students.length
    const totalSubmissions = submissions.length
    const totalAchievements = achievements.length

    // Calculate department-wise distribution
    const departmentStats = students.reduce((acc: any, student: any) => {
      acc[student.department] = (acc[student.department] || 0) + 1
      return acc
    }, {})

    // Calculate achievement type distribution
    const achievementTypeStats = achievements.reduce((acc: any, achievement: Achievement) => {
      acc[achievement.type] = (acc[achievement.type] || 0) + 1
      return acc
    }, {})

    let totalGPA = 0
    let totalAttendance = 0
    let studentsWithGPA = 0
    let studentsWithAttendance = 0

    students.forEach((student: any) => {
      const academicStats = JSON.parse(
        localStorage.getItem(`student_${student.email}_academic_stats`) || '{"gpa": null, "attendance": null}',
      )

      if (academicStats.gpa !== null) {
        totalGPA += academicStats.gpa
        studentsWithGPA++
      }

      if (academicStats.attendance !== null) {
        totalAttendance += academicStats.attendance
        studentsWithAttendance++
      }
    })

    const averageGPA = studentsWithGPA > 0 ? totalGPA / studentsWithGPA : null
    const averageAttendance = studentsWithAttendance > 0 ? totalAttendance / studentsWithAttendance : null

    return {
      totalStudents,
      totalSubmissions,
      totalAchievements,
      departmentStats,
      achievementTypeStats,
      averageGPA,
      averageAttendance,
    }
  }

  const handleAchievementApproval = (
    achievementId: string,
    studentEmail: string,
    action: "approve" | "reject",
    feedbackText?: string,
  ) => {
    // Update the achievement status in student's data
    const studentStats = JSON.parse(
      localStorage.getItem(`student_${studentEmail}_academic_stats`) || '{"achievements": []}',
    )
    const updatedAchievements = studentStats.achievements.map((achievement: any) =>
      achievement.id === achievementId
        ? {
            ...achievement,
            status: action === "approve" ? "approved" : "rejected",
            reviewedAt: new Date().toISOString(),
            reviewedBy: userData.mentorId,
            feedback: feedbackText || "",
          }
        : achievement,
    )

    const updatedStats = { ...studentStats, achievements: updatedAchievements }

    if (action === "approve") {
      const approvedAchievements = updatedAchievements.filter((a: any) => a.status === "approved")
      const achievementCredits = approvedAchievements.reduce((sum: number, a: any) => sum + (a.points || 0), 0)

      // Get any existing semester credits from GPA entries
      const gpaEntries = JSON.parse(localStorage.getItem(`mentor_${userData.mentorId}_gpa_entries`) || "[]")
      const studentGpaEntries = gpaEntries.filter((entry: any) => entry.studentEmail === studentEmail)
      const semesterCredits = studentGpaEntries.reduce((sum: number, entry: any) => sum + (entry.credits || 0), 0)

      updatedStats.credits = achievementCredits + semesterCredits
    }

    localStorage.setItem(`student_${studentEmail}_academic_stats`, JSON.stringify(updatedStats))

    // Remove from pending achievements and update all achievements
    setPendingAchievements((prev) => prev.filter((a) => a.id !== achievementId))
    setAllAchievements((prev) =>
      prev.map((a) =>
        a.id === achievementId
          ? {
              ...a,
              status: action === "approve" ? "approved" : "rejected",
              reviewedAt: new Date().toISOString(),
              reviewedBy: userData.mentorId,
              feedback: feedbackText || "",
            }
          : a,
      ),
    )

    // Add notification to student
    const studentNotifications = JSON.parse(localStorage.getItem(`student_${studentEmail}_notifications`) || "[]")
    const achievementTitle = pendingAchievements.find((a) => a.id === achievementId)?.title || "Unknown Achievement"
    const newNotification = {
      id: Date.now(),
      type: action === "approve" ? "achievement_approved" : "achievement_rejected",
      message: `Your achievement "${achievementTitle}" has been ${action === "approve" ? "approved" : "rejected"}${feedbackText ? ` with feedback: ${feedbackText}` : ""}`,
      time: new Date().toLocaleString(),
      read: false,
    }
    studentNotifications.unshift(newNotification)
    localStorage.setItem(`student_${studentEmail}_notifications`, JSON.stringify(studentNotifications))

    toast({
      title: `Achievement ${action === "approve" ? "Approved" : "Rejected"}`,
      description: `Successfully ${action === "approve" ? "approved" : "rejected"} "${achievementTitle}"`,
    })
  }

  const handleBulkApproval = (action: "approve" | "reject") => {
    if (selectedAchievements.length === 0) {
      toast({
        title: "No Achievements Selected",
        description: "Please select achievements to perform bulk action.",
        variant: "destructive",
      })
      return
    }

    selectedAchievements.forEach((achievementId) => {
      const achievement = pendingAchievements.find((a) => a.id === achievementId)
      if (achievement) {
        handleAchievementApproval(achievementId, achievement.studentEmail, action)
      }
    })

    setSelectedAchievements([])
    toast({
      title: `Bulk ${action === "approve" ? "Approval" : "Rejection"} Complete`,
      description: `${action === "approve" ? "Approved" : "Rejected"} ${selectedAchievements.length} achievements.`,
    })
  }

  const getFilteredAndSortedAchievements = () => {
    let filtered = pendingAchievements

    // Apply filter
    if (achievementFilter !== "all") {
      filtered = filtered.filter((achievement) => achievement.type === achievementFilter)
    }

    // Apply search
    if (achievementSearch) {
      filtered = filtered.filter(
        (achievement) =>
          achievement.title.toLowerCase().includes(achievementSearch.toLowerCase()) ||
          achievement.studentName.toLowerCase().includes(achievementSearch.toLowerCase()) ||
          achievement.description.toLowerCase().includes(achievementSearch.toLowerCase()),
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortBy) {
        case "date":
          aValue = new Date(a.date)
          bValue = new Date(b.date)
          break
        case "student":
          aValue = a.studentName
          bValue = b.studentName
          break
        case "type":
          aValue = a.type
          bValue = b.type
          break
        case "points":
          aValue = a.points
          bValue = b.points
          break
        default:
          aValue = a.title
          bValue = b.title
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    return filtered
  }

  const handleLogout = () => {
    localStorage.removeItem("userRole")
    localStorage.removeItem("userData")
    router.push("/")
  }

  const markNotificationAsRead = (notificationId: number) => {
    const updatedNotifications = notifications.map((notif) =>
      notif.id === notificationId ? { ...notif, read: true } : notif,
    )
    setNotifications(updatedNotifications)
    localStorage.setItem(`mentor_${userData.mentorId}_notifications`, JSON.stringify(updatedNotifications))
  }

  const generateReport = (type: "student" | "achievement" | "submission") => {
    let reportData: any = {}

    switch (type) {
      case "student":
        reportData = {
          title: "Student Progress Report",
          data: students.map((student) => ({
            name: student.name,
            email: student.email,
            department: student.department,
            year: student.year,
            tasksCompleted: tasks.filter((t) => t.assignedTo.includes(student.email) && t.status === "completed")
              .length,
            submissionsCount: submissions.filter((s) => s.studentEmail === student.email).length,
          })),
        }
        break
      case "achievement":
        reportData = {
          title: "Achievement Analytics Report",
          data: analytics.achievementTypeStats,
        }
        break
      case "submission":
        reportData = {
          title: "Submission Analytics Report",
          data: submissions.map((sub) => ({
            student: sub.studentName,
            taskTitle: tasks.find((t) => t.id.toString() === sub.taskId)?.title || "Unknown",
            submittedAt: sub.submittedAt,
            dayReportsCount: Object.keys(sub.dayReports || {}).length,
          })),
        }
        break
    }

    // Mock CSV generation
    const csvContent = JSON.stringify(reportData, null, 2)
    const blob = new Blob([csvContent], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${reportData.title.replace(/\s+/g, "_")}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Report Downloaded",
      description: `${reportData.title} has been downloaded successfully.`,
    })
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const totalTeams = teams.length
  const totalStudents = students.length
  const activeTasks = tasks.filter((task) => task.status === "assigned").length
  const completedTasks = tasks.filter((task) => task.status === "completed").length
  const unreadNotifications = notifications.filter((notif) => !notif.read).length
  const filteredAchievements = getFilteredAndSortedAchievements()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MentorLink</h1>
                <p className="text-sm text-gray-600">Faculty Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{userData.name}</p>
                <p className="text-sm text-gray-600">{userData.designation}</p>
                <p className="text-xs text-blue-600">ID: {userData.mentorId}</p>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Teams</p>
                  <p className="text-3xl font-bold text-blue-600">{totalTeams}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-green-600">{totalStudents}</p>
                </div>
                <UserCheck className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                  <p className="text-3xl font-bold text-orange-600">{activeTasks}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Submissions</p>
                  <p className="text-3xl font-bold text-purple-600">{submissions.length}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                  <p className="text-3xl font-bold text-yellow-600">{pendingAchievements.length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Notifications</p>
                  <p className="text-3xl font-bold text-red-600">{unreadNotifications}</p>
                </div>
                <Bell className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="teams" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="teams">Teams</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="approvals" className="relative">
              Approvals
              {pendingAchievements.length > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs bg-yellow-500">
                  {pendingAchievements.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="attendance">
              <ClipboardList className="w-4 h-4 mr-2" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="notifications" className="relative">
              Notifications
              {unreadNotifications > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs bg-red-500">{unreadNotifications}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* New Attendance tab content */}
          <TabsContent value="attendance" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Attendance Management</h2>
                <p className="text-gray-600">Record and manage student attendance</p>
              </div>
              <Button onClick={handleAttendanceFormSubmit} className="bg-blue-600 hover:bg-blue-700">
                <Calendar className="w-4 h-4 mr-2" />
                Take Attendance
              </Button>
            </div>

            {/* Attendance Form */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Attendance Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="class">Class</Label>
                    <Select
                      value={attendanceForm.class}
                      onValueChange={(value) => setAttendanceForm({ ...attendanceForm, class: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CSE-A">CSE-A</SelectItem>
                        <SelectItem value="CSE-B">CSE-B</SelectItem>
                        <SelectItem value="ECE-A">ECE-A</SelectItem>
                        <SelectItem value="ECE-B">ECE-B</SelectItem>
                        <SelectItem value="MECH-A">MECH-A</SelectItem>
                        <SelectItem value="MECH-B">MECH-B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Select
                      value={attendanceForm.subject}
                      onValueChange={(value) => setAttendanceForm({ ...attendanceForm, subject: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Data Structures">Data Structures</SelectItem>
                        <SelectItem value="DBMS">Database Management Systems</SelectItem>
                        <SelectItem value="Operating Systems">Operating Systems</SelectItem>
                        <SelectItem value="Computer Networks">Computer Networks</SelectItem>
                        <SelectItem value="Software Engineering">Software Engineering</SelectItem>
                        <SelectItem value="Web Development">Web Development</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={attendanceForm.date}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Attendance Records */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Attendance Records</h3>
                {attendanceRecords.length === 0 ? (
                  <div className="text-center py-8">
                    <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Attendance Records</h4>
                    <p className="text-gray-500">Start taking attendance to see records here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {attendanceRecords
                      .slice(-5)
                      .reverse()
                      .map((record) => (
                        <div key={record.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-semibold">
                                {record.subject} - {record.class}
                              </h4>
                              <p className="text-sm text-gray-600">{new Date(record.date).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <div className="flex gap-4 text-sm">
                                <span className="text-green-600">Present: {record.totalPresent}</span>
                                <span className="text-red-600">Absent: {record.totalAbsent}</span>
                                <span className="text-gray-600">Total: {record.totalStudents}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Recorded on {new Date(record.createdAt).toLocaleString()}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Attendance Dialog */}
            <Dialog open={isAttendanceDialogOpen} onOpenChange={setIsAttendanceDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    Take Attendance - {attendanceForm.subject} ({attendanceForm.class})
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Date: {new Date(attendanceForm.date).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={handleMarkAllPresent}>
                        Mark All Present
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleMarkAllAbsent}>
                        Mark All Absent
                      </Button>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {attendanceStudents.filter((s) => s.present).length}
                        </div>
                        <div className="text-sm text-gray-600">Present</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-red-600">
                          {attendanceStudents.filter((s) => !s.present).length}
                        </div>
                        <div className="text-sm text-gray-600">Absent</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-600">{attendanceStudents.length}</div>
                        <div className="text-sm text-gray-600">Total</div>
                      </div>
                    </div>
                  </div>

                  {/* Student List */}
                  <div className="space-y-2">
                    <h4 className="font-semibold">Students</h4>
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {attendanceStudents.map((student) => (
                        <div key={student.email} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={student.present}
                              onCheckedChange={() => handleToggleAttendance(student.email)}
                            />
                            <div>
                              <div className="font-medium">{student.name || "Unknown"}</div>
                              <div className="text-sm text-gray-600">{student.rollNo}</div>
                            </div>
                          </div>
                          <Badge variant={student.present ? "default" : "secondary"}>
                            {student.present ? "Present" : "Absent"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAttendanceDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveAttendance} className="bg-blue-600 hover:bg-blue-700">
                    Save Attendance
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="approvals" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Achievement Approvals</h2>
                <p className="text-gray-600">Review and approve student achievements</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {filteredAchievements.length} of {pendingAchievements.length} Pending
                </Badge>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <History className="w-4 h-4 mr-2" />
                      View History
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Achievement History</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {allAchievements
                        .filter((a) => a.status !== "pending")
                        .map((achievement) => (
                          <Card key={achievement.id}>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge variant={achievement.status === "approved" ? "default" : "destructive"}>
                                      {achievement.status}
                                    </Badge>
                                    <Badge variant="outline">{achievement.type}</Badge>
                                    <span className="text-sm text-gray-500">{achievement.points} points</span>
                                  </div>
                                  <h4 className="font-semibold">{achievement.title}</h4>
                                  <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                                  <div className="text-xs text-gray-500">
                                    <p>Student: {achievement.studentName}</p>
                                    <p>
                                      Reviewed:{" "}
                                      {achievement.reviewedAt
                                        ? new Date(achievement.reviewedAt).toLocaleString()
                                        : "N/A"}
                                    </p>
                                    {achievement.feedback && <p>Feedback: {achievement.feedback}</p>}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-lg border">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search achievements..."
                  value={achievementSearch}
                  onChange={(e) => setAchievementSearch(e.target.value)}
                  className="w-64"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={achievementFilter} onValueChange={setAchievementFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="seminar">Seminar</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                    <SelectItem value="club">Club</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="project">Project</SelectItem>
                    <SelectItem value="competition">Competition</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-gray-500" />
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="type">Type</SelectItem>
                    <SelectItem value="points">Points</SelectItem>
                    <SelectItem value="title">Title</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>
                  {sortOrder === "asc" ? "↑" : "↓"}
                </Button>
              </div>

              {selectedAchievements.length > 0 && (
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-sm text-gray-600">{selectedAchievements.length} selected</span>
                  <Button
                    size="sm"
                    onClick={() => handleBulkApproval("approve")}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckSquare className="w-4 h-4 mr-1" />
                    Approve All
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleBulkApproval("reject")}>
                    <X className="w-4 h-4 mr-1" />
                    Reject All
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setSelectedAchievements([])}>
                    Clear
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {filteredAchievements.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No Pending Achievements</h3>
                    <p className="text-gray-500">
                      {achievementSearch || achievementFilter !== "all"
                        ? "No achievements match your current filters."
                        : "All achievements have been reviewed."}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredAchievements.map((achievement) => (
                  <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={selectedAchievements.includes(achievement.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedAchievements([...selectedAchievements, achievement.id])
                            } else {
                              setSelectedAchievements(selectedAchievements.filter((id) => id !== achievement.id))
                            }
                          }}
                        />

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="outline" className="capitalize">
                              {achievement.type}
                            </Badge>
                            <Badge variant="secondary">{achievement.points} points</Badge>
                            <span className="text-sm text-gray-500">
                              {new Date(achievement.date).toLocaleDateString()}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-gray-900 mb-2">{achievement.title}</h3>

                          <p className="text-gray-600 mb-3">{achievement.description}</p>

                          <div className="flex items-center gap-2 mb-4">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="text-xs">
                                {(achievement.studentName || "Unknown Student")
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium text-gray-700">{achievement.studentName || "Unknown Student"}</span>
                            <span className="text-sm text-gray-500">({achievement.studentEmail})</span>
                          </div>

                          {achievement.documents && achievement.documents.length > 0 && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-2">Documents:</p>
                              <div className="flex flex-wrap gap-2">
                                {achievement.documents.map((doc, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    📄 Document {index + 1}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              setFeedbackDialog({
                                open: true,
                                achievement,
                                action: "approve",
                              })
                              setFeedback("")
                            }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckSquare className="w-4 h-4 mr-1" />
                            Approve
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setFeedbackDialog({
                                open: true,
                                achievement,
                                action: "reject",
                              })
                              setFeedback("")
                            }}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Reject
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setFeedbackDialog({
                                open: true,
                                achievement,
                                action: null,
                              })
                              setFeedback("")
                            }}
                          >
                            <MessageSquare className="w-4 h-4 mr-1" />
                            Feedback
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Dialog open={feedbackDialog.open} onOpenChange={(open) => setFeedbackDialog({ ...feedbackDialog, open })}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {feedbackDialog.action === "approve"
                      ? "Approve Achievement"
                      : feedbackDialog.action === "reject"
                        ? "Reject Achievement"
                        : "Add Feedback"}
                  </DialogTitle>
                </DialogHeader>

                {feedbackDialog.achievement && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold">{feedbackDialog.achievement.title}</h4>
                      <p className="text-sm text-gray-600">by {feedbackDialog.achievement.studentName}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">
                        Feedback {feedbackDialog.action ? "(Optional)" : "(Required)"}
                      </label>
                      <Textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder={
                          feedbackDialog.action === "approve"
                            ? "Great work! This achievement demonstrates..."
                            : feedbackDialog.action === "reject"
                              ? "Please provide more documentation or clarification on..."
                              : "Add your feedback here..."
                        }
                        rows={4}
                      />
                    </div>
                  </div>
                )}

                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setFeedbackDialog({ open: false, achievement: null, action: null })}
                  >
                    Cancel
                  </Button>
                  {feedbackDialog.action && (
                    <Button
                      onClick={() => {
                        if (feedbackDialog.achievement) {
                          handleAchievementApproval(
                            feedbackDialog.achievement.id,
                            feedbackDialog.achievement.studentEmail,
                            feedbackDialog.action!,
                            feedback,
                          )
                        }
                        setFeedbackDialog({ open: false, achievement: null, action: null })
                        setFeedback("")
                      }}
                      className={feedbackDialog.action === "approve" ? "bg-green-600 hover:bg-green-700" : ""}
                      variant={feedbackDialog.action === "reject" ? "destructive" : "default"}
                    >
                      {feedbackDialog.action === "approve" ? "Approve" : "Reject"}
                    </Button>
                  )}
                  {!feedbackDialog.action && (
                    <Button
                      onClick={() => {
                        // Just close dialog for feedback-only mode
                        setFeedbackDialog({ open: false, achievement: null, action: null })
                        setFeedback("")
                        toast({
                          title: "Feedback Noted",
                          description: "Your feedback has been recorded.",
                        })
                      }}
                      disabled={!feedback.trim()}
                    >
                      Save Feedback
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="teams" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Team Management</h2>
                <p className="text-gray-600">Manage your assigned teams and students</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => router.push("/mentor/reports")}>
                  <FileText className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
              </div>
            </div>

            {teams.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Teams Assigned</h3>
                  <p className="text-gray-500">You haven't been assigned any teams yet.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teams.map((team) => (
                  <Card key={team.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">{team.name}</h3>
                        <Badge variant="outline">{team.studentCount} students</Badge>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Active Tasks</span>
                          <Badge className="bg-orange-600">{team.activeTasks}</Badge>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Completed Tasks</span>
                          <Badge className="bg-green-600">{team.completedTasks}</Badge>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Team Members:</p>
                        <div className="space-y-1">
                          {team.students.slice(0, 3).map((student: any) => (
                            <div key={student.email} className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600">
                                  {(student.name || "Unknown")
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                </span>
                              </div>
                              <span className="text-sm text-gray-600">{student.name || "Unknown"}</span>
                            </div>
                          ))}
                          {team.students.length > 3 && (
                            <p className="text-xs text-gray-500">+{team.students.length - 3} more</p>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent"
                        onClick={() => router.push(`/mentor/teams/${team.id}`)}
                      >
                        Manage Team
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            {/* Tasks content */}
          </TabsContent>
          <TabsContent value="analytics" className="space-y-6">
            {/* Analytics content */}
          </TabsContent>
          <TabsContent value="submissions" className="space-y-6">
            {/* Submissions content */}
          </TabsContent>
          <TabsContent value="notifications" className="space-y-6">
            {/* Notifications content */}
          </TabsContent>
          <TabsContent value="profile" className="space-y-6">
            {/* Profile content */}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

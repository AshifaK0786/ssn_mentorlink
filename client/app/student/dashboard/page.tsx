"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Clock,
  FileText,
  GraduationCap,
  LogOut,
  Star,
  Trophy,
  TrendingUp,
  Award,
  CheckCircle,
  Eye,
  ExternalLink,
  Calendar,
  MessageSquare,
  AlertCircle,
  User,
  BarChart3,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface AttendanceRecord {
  id: string
  class: string
  subject: string
  date: string
  present: boolean
  mentorId: string
  recordedAt: string
}

interface Achievement {
  id: string
  type: string
  title: string
  description: string
  date: string
  status: "pending" | "approved" | "rejected"
  points: number
  reviewedAt?: string
  reviewedBy?: string
  feedback?: string
}

export default function StudentDashboard() {
  const [userData, setUserData] = useState<any>(null)
  const [academicStats, setAcademicStats] = useState<any>({})
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [mentorInfo, setMentorInfo] = useState<any>(null)

  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "student" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user)

    // Load academic stats
    const stats = JSON.parse(
      localStorage.getItem(`student_${user.email}_academic_stats`) ||
        '{"achievements": [], "gpa": null, "attendance": null, "credits": 0}',
    )
    setAcademicStats(stats)
    setAchievements(stats.achievements || [])

    // Load attendance records
    const attendance = JSON.parse(localStorage.getItem(`student_${user.email}_attendance`) || "[]")
    setAttendanceRecords(attendance)

    // Load notifications
    const studentNotifications = JSON.parse(localStorage.getItem(`student_${user.email}_notifications`) || "[]")
    setNotifications(studentNotifications)

    // Load tasks
    const teamTasks = JSON.parse(localStorage.getItem(`team_${user.teamId}_tasks`) || "[]")
    const userTasks = teamTasks.filter(
      (task: any) => task.assignedTo.includes(user.email) || task.assignedTo.includes("all"),
    )
    setTasks(userTasks)

    // Load submissions
    const userSubmissions = JSON.parse(localStorage.getItem(`student_${user.email}_submissions`) || "[]")
    setSubmissions(userSubmissions)

    // Load mentor information
    if (user.mentorId) {
      // Find mentor data from all mentor signups
      const allKeys = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith("mentor_signup_")) {
          allKeys.push(key)
        }
      }

      for (const key of allKeys) {
        try {
          const mentorData = JSON.parse(localStorage.getItem(key) || "{}")
          if (mentorData.mentorId === user.mentorId) {
            setMentorInfo(mentorData)
            break
          }
        } catch (error) {
          console.error("Error parsing mentor data:", error)
        }
      }
    }
  }, [router])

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
    localStorage.setItem(`student_${userData.email}_notifications`, JSON.stringify(updatedNotifications))
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  // Calculate stats
  const totalPoints = academicStats.credits || 0
  const approvedAchievements = achievements.filter((a) => a.status === "approved").length
  const pendingAchievements = achievements.filter((a) => a.status === "pending").length
  const rejectedAchievements = achievements.filter((a) => a.status === "rejected").length
  const activeTasks = tasks.filter((t) => t.status === "assigned" || t.status === "scheduled").length
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const currentGPA = academicStats.gpa || "N/A"
  const unreadNotifications = notifications.filter((n) => !n.read).length

  // Calculate attendance percentage
  const totalAttendanceRecords = attendanceRecords.length
  const presentCount = attendanceRecords.filter((r) => r.present).length
  const attendancePercentage =
    totalAttendanceRecords > 0 ? Math.round((presentCount / totalAttendanceRecords) * 100) : 0

  // Recent attendance (last 10 records)
  const recentAttendance = attendanceRecords.slice(-10).reverse()

  // Recent achievements with mentor feedback
  const recentAchievements = achievements.slice(-5).reverse()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MentorLink</h1>
                <p className="text-sm text-gray-600">Student Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button asChild variant="outline" size="sm">
                <Link href={`/portfolio/${userData.email}`}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Portfolio
                </Link>
              </Button>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{userData.name}</p>
                <p className="text-sm text-gray-600">{userData.department}</p>
                <p className="text-xs text-blue-600">Roll: {userData.rollNumber}</p>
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
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Points</p>
                  <p className="text-3xl font-bold text-blue-600">{totalPoints}</p>
                </div>
                <Star className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Achievements</p>
                  <p className="text-3xl font-bold text-green-600">{approvedAchievements}</p>
                  {pendingAchievements > 0 && <p className="text-xs text-yellow-600">{pendingAchievements} pending</p>}
                </div>
                <Trophy className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                  <p className="text-3xl font-bold text-orange-600">{activeTasks}</p>
                  <p className="text-xs text-gray-600">{completedTasks} completed</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Attendance</p>
                  <p className="text-3xl font-bold text-purple-600">{attendancePercentage}%</p>
                  <p className="text-xs text-gray-600">
                    {presentCount}/{totalAttendanceRecords} classes
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">GPA</p>
                  <p className="text-3xl font-bold text-indigo-600">{currentGPA}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-indigo-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Button asChild className="h-auto p-4 flex flex-col items-center gap-2">
                <Link href="/student/achievements">
                  <Award className="w-6 h-6" />
                  <span>Add Achievement</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
                <Link href="/student/tasks">
                  <FileText className="w-6 h-6" />
                  <span>View Tasks</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
                <Link href="/student/submissions">
                  <CheckCircle className="w-6 h-6" />
                  <span>Submissions</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
                <Link href={`/portfolio/${userData.email}`}>
                  <ExternalLink className="w-6 h-6" />
                  <span>My Portfolio</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="notifications" className="relative">
              Notifications
              {unreadNotifications > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs bg-red-500">{unreadNotifications}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="mentor">Mentor</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentAchievements.slice(0, 3).map((achievement) => (
                      <div key={achievement.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            achievement.status === "approved"
                              ? "bg-green-500"
                              : achievement.status === "rejected"
                                ? "bg-red-500"
                                : "bg-yellow-500"
                          }`}
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{achievement.title}</p>
                          <p className="text-xs text-gray-600">
                            {achievement.status === "approved"
                              ? "Approved"
                              : achievement.status === "rejected"
                                ? "Rejected"
                                : "Pending Review"}
                          </p>
                        </div>
                        <Badge
                          variant={
                            achievement.status === "approved"
                              ? "default"
                              : achievement.status === "rejected"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {achievement.points} pts
                        </Badge>
                      </div>
                    ))}
                    {recentAchievements.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">No recent achievements</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Attendance Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Attendance Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Overall Attendance</span>
                      <span className="text-sm font-bold">{attendancePercentage}%</span>
                    </div>
                    <Progress value={attendancePercentage} className="h-2" />

                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-green-600">{presentCount}</div>
                        <div className="text-xs text-gray-600">Present</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-red-600">{totalAttendanceRecords - presentCount}</div>
                        <div className="text-xs text-gray-600">Absent</div>
                      </div>
                    </div>

                    {recentAttendance.slice(0, 3).map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <p className="text-sm font-medium">{record.subject}</p>
                          <p className="text-xs text-gray-600">{new Date(record.date).toLocaleDateString()}</p>
                        </div>
                        <Badge variant={record.present ? "default" : "destructive"}>
                          {record.present ? "Present" : "Absent"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Records</CardTitle>
                <p className="text-sm text-gray-600">Your attendance as recorded by mentors</p>
              </CardHeader>
              <CardContent>
                {attendanceRecords.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Attendance Records</h4>
                    <p className="text-gray-500">Your attendance will appear here once mentors start recording it.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{presentCount}</div>
                        <div className="text-sm text-gray-600">Classes Present</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">{totalAttendanceRecords - presentCount}</div>
                        <div className="text-sm text-gray-600">Classes Absent</div>
                      </div>
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{attendancePercentage}%</div>
                        <div className="text-sm text-gray-600">Attendance Rate</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {recentAttendance.map((record) => (
                        <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{record.subject}</h4>
                              <Badge variant="outline">{record.class}</Badge>
                            </div>
                            <p className="text-sm text-gray-600">{new Date(record.date).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-500">
                              Recorded on {new Date(record.recordedAt).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={record.present ? "default" : "destructive"}>
                            {record.present ? "Present" : "Absent"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Achievements</CardTitle>
                <p className="text-sm text-gray-600">Track your achievements and mentor feedback</p>
              </CardHeader>
              <CardContent>
                {achievements.length === 0 ? (
                  <div className="text-center py-8">
                    <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Achievements Yet</h4>
                    <p className="text-gray-500 mb-4">Start adding your achievements to build your profile.</p>
                    <Button asChild>
                      <Link href="/student/achievements">
                        <Award className="w-4 h-4 mr-2" />
                        Add Achievement
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{approvedAchievements}</div>
                        <div className="text-sm text-gray-600">Approved</div>
                      </div>
                      <div className="text-center p-4 bg-yellow-50 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-600">{pendingAchievements}</div>
                        <div className="text-sm text-gray-600">Pending</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">{rejectedAchievements}</div>
                        <div className="text-sm text-gray-600">Rejected</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {achievements.map((achievement) => (
                        <div key={achievement.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge
                                  variant={
                                    achievement.status === "approved"
                                      ? "default"
                                      : achievement.status === "rejected"
                                        ? "destructive"
                                        : "secondary"
                                  }
                                >
                                  {achievement.status}
                                </Badge>
                                <Badge variant="outline" className="capitalize">
                                  {achievement.type}
                                </Badge>
                                <span className="text-sm text-gray-500">{achievement.points} points</span>
                              </div>
                              <h4 className="font-semibold text-lg">{achievement.title}</h4>
                              <p className="text-gray-600 mb-2">{achievement.description}</p>
                              <p className="text-sm text-gray-500">
                                Submitted: {new Date(achievement.date).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          {achievement.reviewedAt && (
                            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <MessageSquare className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Mentor Feedback</span>
                                <span className="text-xs text-gray-500">
                                  {new Date(achievement.reviewedAt).toLocaleDateString()}
                                </span>
                              </div>
                              {achievement.feedback ? (
                                <p className="text-sm text-gray-600">{achievement.feedback}</p>
                              ) : (
                                <p className="text-sm text-gray-500 italic">No feedback provided</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Tasks</CardTitle>
                <p className="text-sm text-gray-600">Tasks assigned by your mentor</p>
              </CardHeader>
              <CardContent>
                {tasks.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Tasks Assigned</h4>
                    <p className="text-gray-500">Your mentor hasn't assigned any tasks yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tasks.map((task) => (
                      <div key={task.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge
                                variant={
                                  task.status === "completed"
                                    ? "default"
                                    : task.status === "assigned"
                                      ? "secondary"
                                      : "outline"
                                }
                              >
                                {task.status}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                Due: {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            </div>
                            <h4 className="font-semibold text-lg">{task.title}</h4>
                            <p className="text-gray-600">{task.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <p className="text-sm text-gray-600">Updates from your mentor and system</p>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Notifications</h4>
                    <p className="text-gray-500">You're all caught up!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          notification.read ? "bg-gray-50" : "bg-blue-50 border-blue-200"
                        }`}
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                          </div>
                          {!notification.read && <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mentor" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Mentor</CardTitle>
                <p className="text-sm text-gray-600">Information about your assigned mentor</p>
              </CardHeader>
              <CardContent>
                {mentorInfo ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-16 h-16">
                        <AvatarFallback className="text-lg">
                          {mentorInfo.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-xl font-semibold">{mentorInfo.name}</h3>
                        <p className="text-gray-600">{mentorInfo.designation}</p>
                        <p className="text-sm text-gray-500">{mentorInfo.department}</p>
                        <p className="text-sm text-blue-600">ID: {mentorInfo.mentorId}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">Contact Information</h4>
                        <div className="space-y-1 text-sm">
                          <p>
                            <span className="text-gray-600">Email:</span> {mentorInfo.email}
                          </p>
                          {mentorInfo.phone && (
                            <p>
                              <span className="text-gray-600">Phone:</span> {mentorInfo.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Qualifications</h4>
                        <div className="space-y-1 text-sm">
                          {mentorInfo.qualification && (
                            <p>
                              <span className="text-gray-600">Education:</span> {mentorInfo.qualification}
                            </p>
                          )}
                          {mentorInfo.experience && (
                            <p>
                              <span className="text-gray-600">Experience:</span> {mentorInfo.experience}
                            </p>
                          )}
                          {mentorInfo.specialization && (
                            <p>
                              <span className="text-gray-600">Specialization:</span> {mentorInfo.specialization}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No Mentor Assigned</h4>
                    <p className="text-gray-500">You haven't been assigned a mentor yet.</p>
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

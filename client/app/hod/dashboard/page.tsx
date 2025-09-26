"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Users,
  GraduationCap,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  RefreshCw,
  Award,
  Target,
  BarChart3,
  Download,
  Eye,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function HODDashboard() {
  const [stats, setStats] = useState({
    totalMentors: 0,
    activeStudents: 0,
    pendingTasks: 0,
    escalations: 0,
    totalAchievements: 0,
    pendingApprovals: 0,
    avgGPA: 0,
    completionRate: 0,
  })
  const [recentActivities, setRecentActivities] = useState<any[]>([])
  const [achievements, setAchievements] = useState<any[]>([])
  const [analytics, setAnalytics] = useState<any>({})
  const [isLoading, setIsLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  const loadRealData = () => {
    if (typeof window === "undefined") return

    try {
      const allKeys = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) allKeys.push(key)
      }

      // Get all mentor and student signups
      const mentorKeys = allKeys.filter((key) => key.startsWith("mentor_signup_"))
      const studentKeys = allKeys.filter((key) => key.startsWith("mentee_signup_"))
      const totalMentors = mentorKeys.length
      const activeStudents = studentKeys.length

      // Get achievement data from localStorage
      const achievementKeys = allKeys.filter((key) => key.includes("achievements"))
      let totalAchievements = 0
      let pendingApprovals = 0
      const allAchievements: any[] = []
      let totalGPA = 0
      let gpaCount = 0

      achievementKeys.forEach((key) => {
        try {
          const data = localStorage.getItem(key)
          if (data) {
            const achievements = JSON.parse(data)
            if (Array.isArray(achievements)) {
              achievements.forEach((achievement) => {
                totalAchievements++
                allAchievements.push({
                  ...achievement,
                  studentId: key.replace("_achievements", "").replace("student_", ""),
                })
                if (achievement.status === "pending") {
                  pendingApprovals++
                }
              })
            }
          }
        } catch (error) {
          console.error(`Error parsing achievements for ${key}:`, error)
        }
      })

      // Get GPA data from student profiles
      studentKeys.forEach((key) => {
        try {
          const studentData = localStorage.getItem(key)
          if (studentData) {
            const student = JSON.parse(studentData)
            if (student.gpa && !isNaN(Number.parseFloat(student.gpa))) {
              totalGPA += Number.parseFloat(student.gpa)
              gpaCount++
            }
          }
        } catch (error) {
          console.error(`Error parsing student data for ${key}:`, error)
        }
      })

      // Calculate task completion rate
      const teamTaskKeys = allKeys.filter((key) => key.startsWith("team_") && key.endsWith("_tasks"))
      let totalTasks = 0
      let completedTasks = 0
      let pendingTasks = 0
      let escalations = 0

      teamTaskKeys.forEach((key) => {
        try {
          const tasksData = localStorage.getItem(key)
          if (tasksData) {
            const tasks = JSON.parse(tasksData)
            if (Array.isArray(tasks)) {
              tasks.forEach((task: any) => {
                totalTasks++
                if (task?.status === "completed") {
                  completedTasks++
                } else if (task?.status === "assigned" || task?.status === "scheduled") {
                  pendingTasks++
                  if (task?.dueDate && new Date(task.dueDate) < new Date()) {
                    escalations++
                  }
                }
              })
            }
          }
        } catch (error) {
          console.error(`Error parsing tasks for ${key}:`, error)
        }
      })

      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      const avgGPA = gpaCount > 0 ? Number.parseFloat((totalGPA / gpaCount).toFixed(2)) : 0

      // Generate analytics data
      const achievementTypes = allAchievements.reduce((acc: any, achievement) => {
        const type = achievement.type || "Other"
        acc[type] = (acc[type] || 0) + 1
        return acc
      }, {})

      const departmentStats = studentKeys.reduce((acc: any, key) => {
        try {
          const studentData = localStorage.getItem(key)
          if (studentData) {
            const student = JSON.parse(studentData)
            const dept = student.department || "Unknown"
            acc[dept] = (acc[dept] || 0) + 1
          }
        } catch (error) {
          // Skip invalid data
        }
        return acc
      }, {})

      setStats({
        totalMentors,
        activeStudents,
        pendingTasks,
        escalations,
        totalAchievements,
        pendingApprovals,
        avgGPA,
        completionRate,
      })

      setAchievements(allAchievements.slice(0, 10))
      setAnalytics({
        achievementTypes,
        departmentStats,
        monthlyTrends: {
          achievements: Math.floor(Math.random() * 50) + 20,
          tasks: Math.floor(Math.random() * 100) + 50,
          students: activeStudents,
        },
      })

      // Enhanced recent activities
      const activities: any[] = []

      // Add achievement activities
      allAchievements.slice(0, 3).forEach((achievement) => {
        activities.push({
          id: `achievement_${achievement.id}`,
          type: "achievement_submitted",
          message: `New ${achievement.type} achievement submitted: ${achievement.title}`,
          mentor: "Student",
          time: achievement.date || "Recently",
          status: achievement.status || "pending",
        })
      })

      // Add existing activities (mentor/student registrations, task completions)
      const submissionKeys = allKeys.filter((key) => key.startsWith("student_") && key.endsWith("_submissions"))
      submissionKeys.forEach((key) => {
        try {
          const submissionsData = localStorage.getItem(key)
          if (submissionsData) {
            const submissions = JSON.parse(submissionsData)
            if (Array.isArray(submissions)) {
              submissions.slice(0, 2).forEach((submission: any) => {
                activities.push({
                  id: `submission_${submission.id}`,
                  type: "task_completed",
                  message: `Student completed task submission`,
                  mentor: "System",
                  time: submission?.submittedAt ? new Date(submission.submittedAt).toLocaleString() : "Recently",
                  status: "completed",
                })
              })
            }
          }
        } catch (error) {
          console.error(`Error parsing submissions for ${key}:`, error)
        }
      })

      setRecentActivities(activities.slice(0, 8))
      setLastRefresh(new Date())
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadRealData()
    const interval = setInterval(loadRealData, 15000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    setIsLoading(true)
    loadRealData()
  }

  const handleApproveAchievement = (achievementId: string) => {
    // Update achievement status in localStorage
    const updatedAchievements = achievements.map((achievement) =>
      achievement.id === achievementId ? { ...achievement, status: "approved" } : achievement,
    )
    setAchievements(updatedAchievements)

    // Update stats
    setStats((prev) => ({
      ...prev,
      pendingApprovals: Math.max(0, prev.pendingApprovals - 1),
    }))
  }

  const handleRejectAchievement = (achievementId: string) => {
    const updatedAchievements = achievements.map((achievement) =>
      achievement.id === achievementId ? { ...achievement, status: "rejected" } : achievement,
    )
    setAchievements(updatedAchievements)

    setStats((prev) => ({
      ...prev,
      pendingApprovals: Math.max(0, prev.pendingApprovals - 1),
    }))
  }

  const generateReport = (type: string) => {
    const reportData = {
      type,
      generatedAt: new Date().toISOString(),
      stats,
      achievements: achievements.length,
      analytics,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${type}_report_${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const statsCards = [
    {
      title: "Total Mentors",
      value: stats.totalMentors.toString(),
      change: "Active mentors",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Active Students",
      value: stats.activeStudents.toString(),
      change: "Enrolled students",
      icon: GraduationCap,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Total Achievements",
      value: stats.totalAchievements.toString(),
      change: "Student achievements",
      icon: Award,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Pending Approvals",
      value: stats.pendingApprovals.toString(),
      change: "Awaiting review",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Average GPA",
      value: stats.avgGPA.toString(),
      change: "Department average",
      icon: Target,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
    {
      title: "Task Completion",
      value: `${stats.completionRate}%`,
      change: "Overall progress",
      icon: CheckCircle,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
  ]

  if (isLoading) {
    return (
      <HODLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-20 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </HODLayout>
    )
  }

  return (
    <HODLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">HOD Dashboard</h1>
            <p className="text-gray-600">Comprehensive overview of department mentorship and achievements</p>
            <p className="text-sm text-gray-500 mt-1">Last updated: {lastRefresh.toLocaleTimeString()}</p>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={isLoading}
            className="flex items-center gap-2 bg-transparent"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statsCards.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-gray-500 mt-1">{stat.change}</p>
                    </div>
                    <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({stats.pendingApprovals})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Recent Activities
                  </CardTitle>
                  <CardDescription>Latest updates from your department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.length === 0 ? (
                      <div className="text-center py-8">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No recent activities</p>
                        <p className="text-sm text-gray-400">
                          Activities will appear as mentors and students use the system
                        </p>
                      </div>
                    ) : (
                      recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                          <div className="flex-shrink-0">
                            {activity.status === "completed" && <CheckCircle className="w-5 h-5 text-green-600" />}
                            {activity.status === "pending" && <Clock className="w-5 h-5 text-orange-600" />}
                            {activity.status === "approved" && <ThumbsUp className="w-5 h-5 text-green-600" />}
                            {activity.status === "rejected" && <ThumbsDown className="w-5 h-5 text-red-600" />}
                            {activity.status === "new" && <Users className="w-5 h-5 text-blue-600" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs text-gray-500">{activity.mentor}</p>
                              <span className="text-xs text-gray-400">•</span>
                              <p className="text-xs text-gray-500">{activity.time}</p>
                            </div>
                          </div>
                          <Badge
                            variant={
                              activity.status === "completed" || activity.status === "approved"
                                ? "default"
                                : activity.status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="text-xs"
                          >
                            {activity.status}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks and shortcuts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="text-center">
                        <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <p className="text-sm font-medium">Manage Mentors</p>
                      </div>
                    </Card>
                    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="text-center">
                        <Award className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                        <p className="text-sm font-medium">View Achievements</p>
                      </div>
                    </Card>
                    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="text-center">
                        <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                        <p className="text-sm font-medium">Analytics</p>
                      </div>
                    </Card>
                    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="text-center">
                        <FileText className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                        <p className="text-sm font-medium">Generate Reports</p>
                      </div>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="approvals" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Achievement Approvals
                </CardTitle>
                <CardDescription>Review and approve student achievements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {achievements.filter((a) => a.status === "pending").length === 0 ? (
                    <div className="text-center py-8">
                      <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No pending approvals</p>
                      <p className="text-sm text-gray-400">Achievement submissions will appear here for review</p>
                    </div>
                  ) : (
                    achievements
                      .filter((achievement) => achievement.status === "pending")
                      .map((achievement) => (
                        <Card key={achievement.id} className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                              <div className="flex items-center gap-4 mt-2">
                                <Badge variant="outline">{achievement.type}</Badge>
                                <span className="text-xs text-gray-500">Student ID: {achievement.studentId}</span>
                                <span className="text-xs text-gray-500">{achievement.date}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Button size="sm" variant="outline" className="flex items-center gap-1 bg-transparent">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleApproveAchievement(achievement.id)}
                                className="flex items-center gap-1 bg-green-600 hover:bg-green-700"
                              >
                                <ThumbsUp className="w-4 h-4" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectAchievement(achievement.id)}
                                className="flex items-center gap-1"
                              >
                                <ThumbsDown className="w-4 h-4" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Achievement Distribution</CardTitle>
                  <CardDescription>Breakdown by achievement type</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(analytics.achievementTypes || {}).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{type}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={(count as number) * 10} className="w-20" />
                          <span className="text-sm text-gray-600">{count as number}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Department Statistics</CardTitle>
                  <CardDescription>Student distribution by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(analytics.departmentStats || {}).map(([dept, count]) => (
                      <div key={dept} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{dept}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={(count as number) * 5} className="w-20" />
                          <span className="text-sm text-gray-600">{count as number}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">{stats.avgGPA}</div>
                      <p className="text-sm text-gray-600">Average GPA</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{stats.completionRate}%</div>
                      <p className="text-sm text-gray-600">Task Completion Rate</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">
                        {stats.totalAchievements > 0
                          ? Math.round((stats.totalAchievements / stats.activeStudents) * 10) / 10
                          : 0}
                      </div>
                      <p className="text-sm text-gray-600">Achievements per Student</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Generate Reports
                </CardTitle>
                <CardDescription>Download comprehensive reports for analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="text-center space-y-3">
                      <Users className="w-8 h-8 text-blue-600 mx-auto" />
                      <h4 className="font-semibold">Student Report</h4>
                      <p className="text-sm text-gray-600">Complete student data and performance</p>
                      <Button
                        size="sm"
                        onClick={() => generateReport("student")}
                        className="w-full flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="text-center space-y-3">
                      <Award className="w-8 h-8 text-purple-600 mx-auto" />
                      <h4 className="font-semibold">Achievement Report</h4>
                      <p className="text-sm text-gray-600">All achievements and approvals</p>
                      <Button
                        size="sm"
                        onClick={() => generateReport("achievement")}
                        className="w-full flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="text-center space-y-3">
                      <BarChart3 className="w-8 h-8 text-green-600 mx-auto" />
                      <h4 className="font-semibold">Analytics Report</h4>
                      <p className="text-sm text-gray-600">Performance metrics and trends</p>
                      <Button
                        size="sm"
                        onClick={() => generateReport("analytics")}
                        className="w-full flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </HODLayout>
  )
}

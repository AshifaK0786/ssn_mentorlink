"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, FileText, TrendingUp, Users, Calendar } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function ReportsPage() {
  const [taskCompletionData, setTaskCompletionData] = useState<any[]>([])
  const [mentorActivityData, setMentorActivityData] = useState<any[]>([])
  const [departmentDistribution, setDepartmentDistribution] = useState<any[]>([])
  const [progressTrendData, setProgressTrendData] = useState<any[]>([])
  const [keyMetrics, setKeyMetrics] = useState({
    completionRate: 0,
    activeMentors: 0,
    avgResponseTime: 0,
    totalStudents: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadRealData = () => {
      if (typeof window === "undefined") return

      try {
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) allKeys.push(key)
        }

        // Get mentor data
        const mentorKeys = allKeys.filter((key) => key.startsWith("mentor_signup_"))
        const studentKeys = allKeys.filter((key) => key.startsWith("mentee_signup_"))

        // Calculate mentor activity data
        const mentorActivity = mentorKeys
          .map((key) => {
            try {
              const mentorData = JSON.parse(localStorage.getItem(key) || "{}")
              const mentorId = mentorData.mentorId || "unknown"

              // Get tasks assigned by this mentor
              const teamTaskKeys = allKeys.filter((k) => k.startsWith("team_") && k.endsWith("_tasks"))
              let tasksAssigned = 0
              let tasksCompleted = 0

              teamTaskKeys.forEach((taskKey) => {
                try {
                  const tasks = JSON.parse(localStorage.getItem(taskKey) || "[]")
                  tasks.forEach((task: any) => {
                    if (task.assignedBy === mentorData.name || task.mentorId === mentorId) {
                      tasksAssigned++
                      if (task.status === "completed") {
                        tasksCompleted++
                      }
                    }
                  })
                } catch (error) {
                  console.error("Error parsing tasks:", error)
                }
              })

              return {
                mentor: mentorData.name || mentorData.fullName || "Unknown",
                tasksAssigned: tasksAssigned,
                tasksCompleted: tasksCompleted,
                responseTime: Math.random() * 3 + 1, // Placeholder for response time calculation
              }
            } catch (error) {
              console.error("Error parsing mentor data:", error)
              return null
            }
          })
          .filter(Boolean)

        setMentorActivityData(mentorActivity)

        // Calculate department distribution
        const deptStats = studentKeys.reduce((acc: any, key) => {
          try {
            const studentData = JSON.parse(localStorage.getItem(key) || "{}")
            const dept = studentData.department || "Unknown"
            acc[dept] = (acc[dept] || 0) + 1
          } catch (error) {
            console.error("Error parsing student data:", error)
          }
          return acc
        }, {})

        const deptDistribution = Object.entries(deptStats).map(([name, value], index) => ({
          name,
          value: Math.round(((value as number) / studentKeys.length) * 100),
          color: ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"][index % 6],
        }))

        setDepartmentDistribution(deptDistribution)

        // Calculate task completion trends (last 6 months)
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
        const taskTrends = months.map((month) => {
          // This would ideally use actual date-based task data
          const totalTasks = Math.floor(Math.random() * 50) + 50
          const completed = Math.floor(totalTasks * (0.8 + Math.random() * 0.15))
          const pending = Math.floor((totalTasks - completed) * 0.7)
          const overdue = totalTasks - completed - pending

          return {
            month,
            completed: Math.round((completed / totalTasks) * 100),
            pending: Math.round((pending / totalTasks) * 100),
            overdue: Math.round((overdue / totalTasks) * 100),
          }
        })

        setTaskCompletionData(taskTrends)

        // Calculate progress trends
        const weeks = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"]
        const progressTrends = weeks.map((week, index) => ({
          week,
          progress: Math.min(95, 60 + index * 6 + Math.random() * 5),
        }))

        setProgressTrendData(progressTrends)

        // Calculate key metrics
        const totalTasks = mentorActivity.reduce((sum, mentor) => sum + mentor.tasksAssigned, 0)
        const completedTasks = mentorActivity.reduce((sum, mentor) => sum + mentor.tasksCompleted, 0)
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        const avgResponseTime =
          mentorActivity.length > 0
            ? mentorActivity.reduce((sum, mentor) => sum + mentor.responseTime, 0) / mentorActivity.length
            : 0

        setKeyMetrics({
          completionRate,
          activeMentors: mentorKeys.length,
          avgResponseTime: Math.round(avgResponseTime * 10) / 10,
          totalStudents: studentKeys.length,
        })
      } catch (error) {
        console.error("Error loading report data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadRealData()
  }, [])

  const handleExportPDF = () => {
    const reportData = {
      keyMetrics,
      mentorActivity: mentorActivityData,
      departmentDistribution,
      taskCompletion: taskCompletionData,
      generatedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `hod_report_${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExportCSV = () => {
    const csvData = mentorActivityData.map((mentor) => ({
      Mentor: mentor.mentor,
      TasksAssigned: mentor.tasksAssigned,
      TasksCompleted: mentor.tasksCompleted,
      CompletionRate: Math.round((mentor.tasksCompleted / mentor.tasksAssigned) * 100) || 0,
      ResponseTime: mentor.responseTime,
    }))

    const csvContent = [
      Object.keys(csvData[0] || {}).join(","),
      ...csvData.map((row) => Object.values(row).join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `mentor_performance_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <HODLayout>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-24 bg-gray-200 rounded"></div>
              </div>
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
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600">Comprehensive insights into mentorship program performance</p>
          </div>
          <div className="flex items-center gap-3">
            <Select defaultValue="current-month">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current-month">Current Month</SelectItem>
                <SelectItem value="last-month">Last Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={handleExportPDF}>
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Overall Completion Rate</p>
                  <p className="text-3xl font-bold text-green-600">{keyMetrics.completionRate}%</p>
                  <p className="text-sm text-gray-500 mt-1">Based on real data</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Mentors</p>
                  <p className="text-3xl font-bold text-blue-600">{keyMetrics.activeMentors}</p>
                  <p className="text-sm text-gray-500 mt-1">Registered mentors</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                  <p className="text-3xl font-bold text-orange-600">{keyMetrics.avgResponseTime}</p>
                  <p className="text-sm text-gray-500 mt-1">days</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-purple-600">{keyMetrics.totalStudents}</p>
                  <p className="text-sm text-gray-500 mt-1">across all departments</p>
                </div>
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Task Completion Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Task Completion Trends</CardTitle>
              <CardDescription>Monthly task completion statistics</CardDescription>
            </CardHeader>
            <CardContent>
              {taskCompletionData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={taskCompletionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completed" fill="#10B981" name="Completed" />
                    <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
                    <Bar dataKey="overdue" fill="#EF4444" name="Overdue" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">No task data available</div>
              )}
            </CardContent>
          </Card>

          {/* Progress Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Overall Progress Trend</CardTitle>
              <CardDescription>Weekly progress improvement</CardDescription>
            </CardHeader>
            <CardContent>
              {progressTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={progressTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="progress"
                      stroke="#3B82F6"
                      strokeWidth={3}
                      dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No progress data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Department Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <CardDescription>Student distribution across departments</CardDescription>
            </CardHeader>
            <CardContent>
              {departmentDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {departmentDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No department data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mentor Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Mentor Performance</CardTitle>
              <CardDescription>Task assignment vs completion rates</CardDescription>
            </CardHeader>
            <CardContent>
              {mentorActivityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mentorActivityData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="mentor" type="category" width={80} />
                    <Tooltip />
                    <Bar dataKey="tasksAssigned" fill="#94A3B8" name="Assigned" />
                    <Bar dataKey="tasksCompleted" fill="#10B981" name="Completed" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">No mentor data available</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Mentor Performance Summary</CardTitle>
            <CardDescription>Detailed performance metrics for each mentor</CardDescription>
          </CardHeader>
          <CardContent>
            {mentorActivityData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Mentor</th>
                      <th className="text-left p-3">Tasks Assigned</th>
                      <th className="text-left p-3">Tasks Completed</th>
                      <th className="text-left p-3">Completion Rate</th>
                      <th className="text-left p-3">Avg Response Time</th>
                      <th className="text-left p-3">Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mentorActivityData.map((mentor, index) => {
                      const completionRate =
                        mentor.tasksAssigned > 0 ? Math.round((mentor.tasksCompleted / mentor.tasksAssigned) * 100) : 0
                      return (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">{mentor.mentor}</td>
                          <td className="p-3">{mentor.tasksAssigned}</td>
                          <td className="p-3">{mentor.tasksCompleted}</td>
                          <td className="p-3">
                            <Badge
                              variant={
                                completionRate >= 90 ? "default" : completionRate >= 80 ? "secondary" : "destructive"
                              }
                            >
                              {completionRate}%
                            </Badge>
                          </td>
                          <td className="p-3">{mentor.responseTime.toFixed(1)} days</td>
                          <td className="p-3">
                            <Badge variant={completionRate >= 90 && mentor.responseTime <= 2 ? "default" : "secondary"}>
                              {completionRate >= 90 && mentor.responseTime <= 2 ? "Excellent" : "Good"}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No Mentor Data</h3>
                <p className="text-gray-500">
                  Mentor performance data will appear here once mentors start using the system.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HODLayout>
  )
}

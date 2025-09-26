"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import {
  Download,
  FileText,
  TrendingUp,
  Users,
  Award,
  CalendarIcon,
  Filter,
  BarChart3,
  PieChartIcon,
  LineChartIcon,
  Table,
  Mail,
  Printer,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface ReportData {
  students: any[]
  achievements: any[]
  tasks: any[]
  submissions: any[]
  gpaEntries: any[]
  attendance: any[]
}

interface ChartData {
  name: string
  value: number
  [key: string]: any
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82CA9D"]

export default function MentorReports() {
  const [userData, setUserData] = useState<any>(null)
  const [reportData, setReportData] = useState<ReportData>({
    students: [],
    achievements: [],
    tasks: [],
    submissions: [],
    gpaEntries: [],
    attendance: [],
  })
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(),
  })
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedYear, setSelectedYear] = useState<string>("all")
  const [reportType, setReportType] = useState<string>("overview")

  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "mentor" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user)
    loadReportData(user.mentorId)
  }, [router])

  const loadReportData = (mentorId: string) => {
    // Load all students under this mentor
    const students = JSON.parse(localStorage.getItem(`mentor_${mentorId}_students`) || "[]")

    // Load all achievements from students
    const allAchievements: any[] = []
    const allTasks: any[] = []
    const allSubmissions: any[] = []
    const allAttendance: any[] = []

    students.forEach((student: any) => {
      // Load student achievements
      const studentStats = JSON.parse(
        localStorage.getItem(`student_${student.email}_academic_stats`) || '{"achievements": []}',
      )
      const studentAchievements = studentStats.achievements.map((achievement: any) => ({
        ...achievement,
        studentEmail: student.email,
        studentName: student.name,
        studentDepartment: student.department,
        studentYear: student.year,
      }))
      allAchievements.push(...studentAchievements)

      // Load student submissions
      const studentSubmissions = JSON.parse(localStorage.getItem(`student_${student.email}_submissions`) || "[]")
      const submissionsWithStudentInfo = studentSubmissions.map((sub: any) => ({
        ...sub,
        studentEmail: student.email,
        studentName: student.name,
        studentDepartment: student.department,
        studentYear: student.year,
      }))
      allSubmissions.push(...submissionsWithStudentInfo)

      // Load attendance data
      const attendanceData = JSON.parse(localStorage.getItem(`student_${student.email}_attendance`) || "[]")
      const attendanceWithStudentInfo = attendanceData.map((att: any) => ({
        ...att,
        studentEmail: student.email,
        studentName: student.name,
        studentDepartment: student.department,
        studentYear: student.year,
      }))
      allAttendance.push(...attendanceWithStudentInfo)
    })

    // Load team tasks
    const teamIds = [...new Set(students.map((s: any) => s.teamId))]
    teamIds.forEach((teamId) => {
      const teamTasks = JSON.parse(localStorage.getItem(`team_${teamId}_tasks`) || "[]")
      allTasks.push(...teamTasks.map((task: any) => ({ ...task, teamId })))
    })

    // Load GPA entries
    const gpaEntries = JSON.parse(localStorage.getItem(`mentor_${mentorId}_gpa_entries`) || "[]")

    setReportData({
      students,
      achievements: allAchievements,
      tasks: allTasks,
      submissions: allSubmissions,
      gpaEntries,
      attendance: allAttendance,
    })
  }

  const filterDataByDateAndCriteria = (data: any[], dateField = "date") => {
    let filtered = data

    // Filter by date range
    if (dateRange.from && dateRange.to) {
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item[dateField] || item.createdAt || item.submittedAt || new Date())
        return itemDate >= dateRange.from! && itemDate <= dateRange.to!
      })
    }

    // Filter by department
    if (selectedDepartment !== "all") {
      filtered = filtered.filter(
        (item) => item.studentDepartment === selectedDepartment || item.department === selectedDepartment,
      )
    }

    // Filter by year
    if (selectedYear !== "all") {
      filtered = filtered.filter((item) => item.studentYear === selectedYear || item.year === selectedYear)
    }

    return filtered
  }

  const generateOverviewData = () => {
    const filteredStudents = filterDataByDateAndCriteria(reportData.students, "createdAt")
    const filteredAchievements = filterDataByDateAndCriteria(reportData.achievements)
    const filteredTasks = filterDataByDateAndCriteria(reportData.tasks, "createdAt")
    const filteredSubmissions = filterDataByDateAndCriteria(reportData.submissions, "submittedAt")

    return {
      totalStudents: filteredStudents.length,
      totalAchievements: filteredAchievements.length,
      approvedAchievements: filteredAchievements.filter((a) => a.status === "approved").length,
      pendingAchievements: filteredAchievements.filter((a) => a.status === "pending").length,
      totalTasks: filteredTasks.length,
      completedTasks: filteredTasks.filter((t) => t.status === "completed").length,
      totalSubmissions: filteredSubmissions.length,
      averageGPA: calculateAverageGPA(filteredStudents),
      averageAttendance: calculateAverageAttendance(filteredStudents),
    }
  }

  const calculateAverageGPA = (students: any[]) => {
    const gpaEntries = reportData.gpaEntries.filter((entry) =>
      students.some((student) => student.email === entry.studentEmail),
    )

    if (gpaEntries.length === 0) return 0

    const totalGPA = gpaEntries.reduce((sum, entry) => sum + (entry.gpa || 0), 0)
    return (totalGPA / gpaEntries.length).toFixed(2)
  }

  const calculateAverageAttendance = (students: any[]) => {
    let totalAttendance = 0
    let studentsWithAttendance = 0

    students.forEach((student) => {
      const studentStats = JSON.parse(
        localStorage.getItem(`student_${student.email}_academic_stats`) || '{"attendance": null}',
      )
      if (studentStats.attendance !== null) {
        totalAttendance += studentStats.attendance
        studentsWithAttendance++
      }
    })

    return studentsWithAttendance > 0 ? (totalAttendance / studentsWithAttendance).toFixed(1) : "0"
  }

  const generateDepartmentData = (): ChartData[] => {
    const filteredStudents = filterDataByDateAndCriteria(reportData.students, "createdAt")
    const departmentCounts = filteredStudents.reduce((acc: any, student) => {
      acc[student.department] = (acc[student.department] || 0) + 1
      return acc
    }, {})

    return Object.entries(departmentCounts).map(([name, value]) => ({
      name,
      value: value as number,
    }))
  }

  const generateAchievementTypeData = (): ChartData[] => {
    const filteredAchievements = filterDataByDateAndCriteria(reportData.achievements)
    const typeCounts = filteredAchievements.reduce((acc: any, achievement) => {
      acc[achievement.type] = (acc[achievement.type] || 0) + 1
      return acc
    }, {})

    return Object.entries(typeCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: value as number,
    }))
  }

  const generateMonthlyProgressData = (): ChartData[] => {
    const months = []
    const currentDate = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthName = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" })

      const monthAchievements = reportData.achievements.filter((a) => {
        const achievementDate = new Date(a.date)
        return (
          achievementDate.getMonth() === date.getMonth() &&
          achievementDate.getFullYear() === date.getFullYear() &&
          a.status === "approved"
        )
      }).length

      const monthTasks = reportData.tasks.filter((t) => {
        const taskDate = new Date(t.createdAt || new Date())
        return (
          taskDate.getMonth() === date.getMonth() &&
          taskDate.getFullYear() === date.getFullYear() &&
          t.status === "completed"
        )
      }).length

      months.push({
        name: monthName,
        achievements: monthAchievements,
        tasks: monthTasks,
        value: monthAchievements + monthTasks,
      })
    }

    return months
  }

  const generateStudentPerformanceData = () => {
    const filteredStudents = filterDataByDateAndCriteria(reportData.students, "createdAt")

    return filteredStudents
      .map((student) => {
        const studentAchievements = reportData.achievements.filter(
          (a) => a.studentEmail === student.email && a.status === "approved",
        )
        const studentTasks = reportData.tasks.filter(
          (t) => t.assignedTo && t.assignedTo.includes(student.email) && t.status === "completed",
        )
        const studentGPA = reportData.gpaEntries.find((g) => g.studentEmail === student.email)?.gpa || 0
        const studentStats = JSON.parse(
          localStorage.getItem(`student_${student.email}_academic_stats`) || '{"attendance": 0}',
        )

        return {
          name: student.name,
          email: student.email,
          department: student.department,
          year: student.year,
          achievements: studentAchievements.length,
          tasks: studentTasks.length,
          gpa: studentGPA,
          attendance: studentStats.attendance || 0,
          totalPoints: studentAchievements.reduce((sum, a) => sum + (a.points || 0), 0),
        }
      })
      .sort((a, b) => b.totalPoints - a.totalPoints)
  }

  const exportReport = (format: "csv" | "json" | "pdf") => {
    const overviewData = generateOverviewData()
    const studentPerformanceData = generateStudentPerformanceData()
    const departmentData = generateDepartmentData()
    const achievementData = generateAchievementTypeData()

    const reportContent = {
      generatedAt: new Date().toISOString(),
      dateRange: {
        from: dateRange.from?.toISOString(),
        to: dateRange.to?.toISOString(),
      },
      filters: {
        department: selectedDepartment,
        year: selectedYear,
      },
      overview: overviewData,
      studentPerformance: studentPerformanceData,
      departmentDistribution: departmentData,
      achievementTypes: achievementData,
      monthlyProgress: generateMonthlyProgressData(),
    }

    let content: string
    let filename: string
    let mimeType: string

    switch (format) {
      case "csv":
        // Convert to CSV format
        const csvRows = [
          ["Student Name", "Email", "Department", "Year", "Achievements", "Tasks", "GPA", "Attendance", "Total Points"],
          ...studentPerformanceData.map((student) => [
            student.name,
            student.email,
            student.department,
            student.year,
            student.achievements,
            student.tasks,
            student.gpa,
            student.attendance,
            student.totalPoints,
          ]),
        ]
        content = csvRows.map((row) => row.join(",")).join("\n")
        filename = `mentor_report_${format(new Date(), "yyyy-MM-dd")}.csv`
        mimeType = "text/csv"
        break
      case "json":
        content = JSON.stringify(reportContent, null, 2)
        filename = `mentor_report_${format(new Date(), "yyyy-MM-dd")}.json`
        mimeType = "application/json"
        break
      case "pdf":
        // For PDF, we'll create a formatted text version
        content = `
MENTOR REPORT
Generated: ${new Date().toLocaleString()}
Date Range: ${dateRange.from?.toLocaleDateString()} - ${dateRange.to?.toLocaleDateString()}

OVERVIEW
========
Total Students: ${overviewData.totalStudents}
Total Achievements: ${overviewData.totalAchievements}
Approved Achievements: ${overviewData.approvedAchievements}
Pending Achievements: ${overviewData.pendingAchievements}
Total Tasks: ${overviewData.totalTasks}
Completed Tasks: ${overviewData.completedTasks}
Average GPA: ${overviewData.averageGPA}
Average Attendance: ${overviewData.averageAttendance}%

STUDENT PERFORMANCE
==================
${studentPerformanceData
  .map(
    (student) =>
      `${student.name} (${student.email})
  Department: ${student.department} | Year: ${student.year}
  Achievements: ${student.achievements} | Tasks: ${student.tasks}
  GPA: ${student.gpa} | Attendance: ${student.attendance}%
  Total Points: ${student.totalPoints}
  `,
  )
  .join("\n")}
        `
        filename = `mentor_report_${format(new Date(), "yyyy-MM-dd")}.txt`
        mimeType = "text/plain"
        break
      default:
        return
    }

    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Report Exported",
      description: `Report has been exported as ${format.toUpperCase()} successfully.`,
    })
  }

  const sendReportByEmail = () => {
    // Mock email functionality
    toast({
      title: "Report Sent",
      description: "Report has been sent to your email address.",
    })
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const overviewData = generateOverviewData()
  const departmentData = generateDepartmentData()
  const achievementTypeData = generateAchievementTypeData()
  const monthlyProgressData = generateMonthlyProgressData()
  const studentPerformanceData = generateStudentPerformanceData()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Reports & Analytics</h1>
                <p className="text-sm text-gray-600">Comprehensive mentor dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Report Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Date Range</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange.from}
                      selected={dateRange}
                      onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Department</label>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Information Technology">Information Technology</SelectItem>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Mechanical">Mechanical</SelectItem>
                    <SelectItem value="Civil">Civil</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Academic Year</label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    <SelectItem value="1st Year">1st Year</SelectItem>
                    <SelectItem value="2nd Year">2nd Year</SelectItem>
                    <SelectItem value="3rd Year">3rd Year</SelectItem>
                    <SelectItem value="4th Year">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Report Type</label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Report Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overview">Overview</SelectItem>
                    <SelectItem value="detailed">Detailed Analysis</SelectItem>
                    <SelectItem value="performance">Performance Metrics</SelectItem>
                    <SelectItem value="trends">Trend Analysis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Actions */}
        <Card className="mb-8">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">Export Options</h3>
                <Badge variant="secondary">{overviewData.totalStudents} students</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => exportReport("csv")}>
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportReport("json")}>
                  <Download className="w-4 h-4 mr-2" />
                  JSON
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportReport("pdf")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Text Report
                </Button>
                <Button variant="outline" size="sm" onClick={sendReportByEmail}>
                  <Mail className="w-4 h-4 mr-2" />
                  Email
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-blue-600">{overviewData.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved Achievements</p>
                  <p className="text-3xl font-bold text-green-600">{overviewData.approvedAchievements}</p>
                </div>
                <Award className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average GPA</p>
                  <p className="text-3xl font-bold text-purple-600">{overviewData.averageGPA}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Attendance</p>
                  <p className="text-3xl font-bold text-orange-600">{overviewData.averageAttendance}%</p>
                </div>
                <BarChart3 className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Analytics */}
        <Tabs defaultValue="charts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="charts">Charts & Graphs</TabsTrigger>
            <TabsTrigger value="performance">Student Performance</TabsTrigger>
            <TabsTrigger value="detailed">Detailed Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="w-5 h-5" />
                    Department Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {departmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Achievement Types */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Achievement Types
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={achievementTypeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Monthly Progress */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LineChartIcon className="w-5 h-5" />
                    Monthly Progress Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthlyProgressData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="achievements" stackId="1" stroke="#8884d8" fill="#8884d8" />
                      <Area type="monotone" dataKey="tasks" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  Student Performance Rankings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Rank</th>
                        <th className="text-left p-2">Student</th>
                        <th className="text-left p-2">Department</th>
                        <th className="text-left p-2">Year</th>
                        <th className="text-left p-2">Achievements</th>
                        <th className="text-left p-2">Tasks</th>
                        <th className="text-left p-2">GPA</th>
                        <th className="text-left p-2">Attendance</th>
                        <th className="text-left p-2">Total Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentPerformanceData.map((student, index) => (
                        <tr key={student.email} className="border-b hover:bg-gray-50">
                          <td className="p-2">
                            <Badge variant={index < 3 ? "default" : "secondary"}>#{index + 1}</Badge>
                          </td>
                          <td className="p-2 font-medium">{student.name}</td>
                          <td className="p-2">{student.department}</td>
                          <td className="p-2">{student.year}</td>
                          <td className="p-2">
                            <Badge variant="outline">{student.achievements}</Badge>
                          </td>
                          <td className="p-2">
                            <Badge variant="outline">{student.tasks}</Badge>
                          </td>
                          <td className="p-2">{student.gpa.toFixed(2)}</td>
                          <td className="p-2">{student.attendance}%</td>
                          <td className="p-2">
                            <Badge className="bg-green-600">{student.totalPoints}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Achievement Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Achievements</span>
                      <Badge>{overviewData.totalAchievements}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Approved</span>
                      <Badge className="bg-green-600">{overviewData.approvedAchievements}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Pending</span>
                      <Badge className="bg-yellow-600">{overviewData.pendingAchievements}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Approval Rate</span>
                      <Badge variant="outline">
                        {overviewData.totalAchievements > 0
                          ? ((overviewData.approvedAchievements / overviewData.totalAchievements) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Task Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Tasks</span>
                      <Badge>{overviewData.totalTasks}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Completed</span>
                      <Badge className="bg-green-600">{overviewData.completedTasks}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>In Progress</span>
                      <Badge className="bg-blue-600">{overviewData.totalTasks - overviewData.completedTasks}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Completion Rate</span>
                      <Badge variant="outline">
                        {overviewData.totalTasks > 0
                          ? ((overviewData.completedTasks / overviewData.totalTasks) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

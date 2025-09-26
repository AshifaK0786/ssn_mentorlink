"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import { Users, CalendarIcon, Save, ArrowLeft, UserCheck, UserX } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface Student {
  email: string
  name: string
  rollNumber: string
  department: string
  year: string
  teamId: string
}

interface AttendanceRecord {
  studentEmail: string
  date: string
  subject: string
  class: string
  status: "present" | "absent"
  markedBy: string
  markedAt: string
}

const CLASSES = ["CSE-A", "CSE-B", "CSE-C", "IT-A", "IT-B", "ECE-A", "ECE-B", "EEE-A", "MECH-A", "CIVIL-A"]

const SUBJECTS = [
  "Data Structures and Algorithms",
  "Database Management Systems",
  "Computer Networks",
  "Operating Systems",
  "Software Engineering",
  "Web Technologies",
  "Machine Learning",
  "Artificial Intelligence",
  "Computer Graphics",
  "Compiler Design",
]

export default function AttendancePage() {
  const [userData, setUserData] = useState<any>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [attendanceData, setAttendanceData] = useState<{ [key: string]: boolean }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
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

    // Load mentor's students
    const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${user.mentorId}_students`) || "[]")
    setStudents(mentorStudents)
  }, [router])

  // Filter students by selected class
  const filteredStudents = students.filter((student) =>
    selectedClass ? student.department === selectedClass.split("-")[0] : true,
  )

  const handleAttendanceChange = (studentEmail: string, isPresent: boolean) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentEmail]: isPresent,
    }))
  }

  const handleSelectAll = (isPresent: boolean) => {
    const newAttendanceData: { [key: string]: boolean } = {}
    filteredStudents.forEach((student) => {
      newAttendanceData[student.email] = isPresent
    })
    setAttendanceData(newAttendanceData)
  }

  const handleSubmitAttendance = async () => {
    if (!selectedClass || !selectedSubject) {
      toast({
        title: "Missing Information",
        description: "Please select both class and subject before submitting attendance.",
        variant: "destructive",
      })
      return
    }

    if (filteredStudents.length === 0) {
      toast({
        title: "No Students",
        description: "No students found for the selected class.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const dateString = format(selectedDate, "yyyy-MM-dd")
      const attendanceRecords: AttendanceRecord[] = []

      // Create attendance records for each student
      filteredStudents.forEach((student) => {
        const status = attendanceData[student.email] ? "present" : "absent"
        const record: AttendanceRecord = {
          studentEmail: student.email,
          date: dateString,
          subject: selectedSubject,
          class: selectedClass,
          status,
          markedBy: userData.mentorId,
          markedAt: new Date().toISOString(),
        }
        attendanceRecords.push(record)

        // Update student's attendance record
        const existingAttendance = JSON.parse(localStorage.getItem(`student_${student.email}_attendance`) || "[]")

        // Remove any existing record for the same date, subject, and class
        const filteredAttendance = existingAttendance.filter(
          (att: AttendanceRecord) =>
            !(att.date === dateString && att.subject === selectedSubject && att.class === selectedClass),
        )

        // Add new record
        filteredAttendance.push(record)
        localStorage.setItem(`student_${student.email}_attendance`, JSON.stringify(filteredAttendance))

        // Update student's academic stats with attendance percentage
        const academicStats = JSON.parse(
          localStorage.getItem(`student_${student.email}_academic_stats`) ||
            '{"gpa": 0, "credits": 0, "attendance": 0, "achievements": []}',
        )

        // Calculate new attendance percentage
        const totalRecords = filteredAttendance.length
        const presentRecords = filteredAttendance.filter((att: AttendanceRecord) => att.status === "present").length
        const attendancePercentage = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0

        academicStats.attendance = attendancePercentage
        localStorage.setItem(`student_${student.email}_academic_stats`, JSON.stringify(academicStats))

        // Add notification to student
        const studentNotifications = JSON.parse(localStorage.getItem(`student_${student.email}_notifications`) || "[]")
        const notification = {
          id: Date.now() + Math.random(),
          type: "attendance_marked",
          message: `Attendance marked for ${selectedSubject} on ${format(selectedDate, "MMM dd, yyyy")} - ${status.toUpperCase()}`,
          time: new Date().toLocaleString(),
          read: false,
        }
        studentNotifications.unshift(notification)
        localStorage.setItem(`student_${student.email}_notifications`, JSON.stringify(studentNotifications))
      })

      // Store attendance session for mentor records
      const mentorAttendanceSessions = JSON.parse(
        localStorage.getItem(`mentor_${userData.mentorId}_attendance_sessions`) || "[]",
      )

      const session = {
        id: Date.now(),
        date: dateString,
        class: selectedClass,
        subject: selectedSubject,
        studentsCount: filteredStudents.length,
        presentCount: Object.values(attendanceData).filter(Boolean).length,
        absentCount: filteredStudents.length - Object.values(attendanceData).filter(Boolean).length,
        markedAt: new Date().toISOString(),
        records: attendanceRecords,
      }

      mentorAttendanceSessions.unshift(session)
      localStorage.setItem(`mentor_${userData.mentorId}_attendance_sessions`, JSON.stringify(mentorAttendanceSessions))

      toast({
        title: "Attendance Submitted Successfully",
        description: `Attendance marked for ${filteredStudents.length} students in ${selectedClass} - ${selectedSubject}`,
      })

      // Reset form
      setAttendanceData({})
      setSelectedClass("")
      setSelectedSubject("")
      setSelectedDate(new Date())
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit attendance. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const presentCount = Object.values(attendanceData).filter(Boolean).length
  const absentCount = filteredStudents.length - presentCount

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <Link href="/mentor/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Attendance Management</h1>
                <p className="text-sm text-gray-600">Mark student attendance</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{userData.name}</p>
              <p className="text-xs text-gray-600">{userData.designation}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Selection Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Attendance Details</CardTitle>
            <CardDescription>Select class, subject, and date to mark attendance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Class Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Class</label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Subject Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Subject</label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Students List */}
        {selectedClass && selectedSubject && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Students - {selectedClass}</CardTitle>
                  <CardDescription>
                    {selectedSubject} • {format(selectedDate, "MMM dd, yyyy")}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600">
                    <span className="text-green-600 font-medium">Present: {presentCount}</span>
                    {" • "}
                    <span className="text-red-600 font-medium">Absent: {absentCount}</span>
                    {" • "}
                    <span className="font-medium">Total: {filteredStudents.length}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAll(true)}
                      className="text-green-600 border-green-600 hover:bg-green-50"
                    >
                      <UserCheck className="w-4 h-4 mr-2" />
                      Mark All Present
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAll(false)}
                      className="text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <UserX className="w-4 h-4 mr-2" />
                      Mark All Absent
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Students Found</h3>
                  <p className="text-gray-500">No students found for the selected class.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.email}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-lg border transition-colors",
                        attendanceData[student.email] === true
                          ? "bg-green-50 border-green-200"
                          : attendanceData[student.email] === false
                            ? "bg-red-50 border-red-200"
                            : "bg-white border-gray-200",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={`/generic-placeholder-graphic.png?height=40&width=40`} />
                          <AvatarFallback>
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium text-gray-900">{student.name}</h4>
                          <p className="text-sm text-gray-600">
                            {student.rollNumber} • {student.department} • Year {student.year}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <Checkbox
                              checked={attendanceData[student.email] === true}
                              onCheckedChange={(checked) => handleAttendanceChange(student.email, checked as boolean)}
                              className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                            />
                            <span className="text-sm font-medium text-green-700">Present</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <Checkbox
                              checked={attendanceData[student.email] === false}
                              onCheckedChange={(checked) =>
                                handleAttendanceChange(student.email, !(checked as boolean))
                              }
                              className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                            />
                            <span className="text-sm font-medium text-red-700">Absent</span>
                          </label>
                        </div>

                        {attendanceData[student.email] !== undefined && (
                          <Badge
                            variant={attendanceData[student.email] ? "default" : "destructive"}
                            className={
                              attendanceData[student.email]
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-red-600 hover:bg-red-700"
                            }
                          >
                            {attendanceData[student.email] ? "Present" : "Absent"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredStudents.length > 0 && (
                <div className="flex justify-end pt-6 border-t">
                  <Button
                    onClick={handleSubmitAttendance}
                    disabled={isSubmitting || Object.keys(attendanceData).length === 0}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSubmitting ? "Submitting..." : "Submit Attendance"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

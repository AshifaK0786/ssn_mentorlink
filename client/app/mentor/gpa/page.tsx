"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import {
  Users,
  ArrowLeft,
  Save,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  GraduationCap,
  BookOpen,
  TrendingUp,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Base URL of the backend API
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000"

interface Student {
  id: string
  email: string
  name: string
  rollNumber?: string
  department?: string
  year?: string
  teamId?: string
}

interface GPAEntry {
  studentEmail: string
  studentName: string
  semester: string
  gpa: number
  credits: number
  enteredBy: string
  enteredAt: string
  approved: boolean
  approvedAt?: string
}

const SEMESTERS = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
]

export default function GPAEntryPage() {
  const [userData, setUserData] = useState<any>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [selectedSemester, setSelectedSemester] = useState<string>("")
  const [gpaEntries, setGpaEntries] = useState<{ [key: string]: { gpa: string; credits: string } }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [existingEntries, setExistingEntries] = useState<GPAEntry[]>([])
  const router = useRouter()

  const token = useMemo(() => {
    // try common keys
    return (
      (typeof window !== "undefined" && (localStorage.getItem("token") || localStorage.getItem("authToken"))) ||
      ""
    )
  }, [])

  const semesterNumber = useMemo(() => {
    if (!selectedSemester) return null
    const idx = SEMESTERS.indexOf(selectedSemester)
    return idx >= 0 ? idx + 1 : null
  }, [selectedSemester])

  useEffect(() => {
    // Ensure mentor is authenticated via backend
    const role = localStorage.getItem("userRole")

    // If there is no backend token, ask user to login (backend login will issue a token)
    const storedToken = localStorage.getItem("token") || localStorage.getItem("authToken")
    if (!storedToken) {
      toast({
        title: "Login required",
        description: "Please sign in (backend) so GPA entries can be stored in MongoDB.",
        variant: "destructive",
      })
      router.push("/mentor/login")
      return
    }

    // Optionally still use existing local role redirect for UX, but backend auth is the source of truth
    if (role !== "mentor") {
      router.push("/login")
      return
    }

    // Load current mentor from backend and then load mentees/students via teams
    ;(async () => {
      try {
        const meRes = await fetch(`${API_BASE}/api/users/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
          cache: "no-store",
        })
        if (!meRes.ok) throw new Error("Failed to load user")
        const me = await meRes.json()
        setUserData({
          name: me.fullName,
          email: me.email,
          id: me._id || me.id,
          role: me.role,
          department: me.department,
        })

        // Load mentor's teams with members; flatten to student list
        const teamsRes = await fetch(`${API_BASE}/api/teams/mine`, {
          headers: { Authorization: `Bearer ${storedToken}` },
          cache: "no-store",
        })
        if (!teamsRes.ok) throw new Error("Failed to load teams")
        const teams = await teamsRes.json()
        const membersMap = new Map<string, Student>()
        for (const t of teams) {
          for (const m of t.members || []) {
            const id = m._id || m.id
            if (!membersMap.has(id)) {
              membersMap.set(id, {
                id,
                email: m.email,
                name: m.fullName || m.name || m.email,
                department: m.department,
                teamId: t._id || t.id,
              })
            }
          }
        }
        setStudents(Array.from(membersMap.values()))

        // There is no mentor-wide GPA history endpoint; keep local history for UI
        const history = JSON.parse(localStorage.getItem(`mentor_${me._id || me.id}_gpa_entries`) || "[]")
        setExistingEntries(history)
      } catch (e) {
        console.error(e)
        toast({ title: "Error", description: "Failed to load your data.", variant: "destructive" })
      }
    })()
  }, [router])

  const handleGPAChange = (studentEmail: string, field: "gpa" | "credits", value: string) => {
    setGpaEntries((prev) => ({
      ...prev,
      [studentEmail]: {
        ...prev[studentEmail],
        [field]: value,
      },
    }))
  }

  const handleSubmitGPA = async () => {
    if (!selectedSemester || !semesterNumber) {
      toast({
        title: "Missing Information",
        description: "Please select a semester before submitting GPA entries.",
        variant: "destructive",
      })
      return
    }

    const validEntries = Object.entries(gpaEntries).filter(
      ([_, entry]) =>
        entry.gpa &&
        entry.credits &&
        Number.parseFloat(entry.gpa) >= 0 &&
        Number.parseFloat(entry.gpa) <= 10 &&
        Number.parseInt(entry.credits) >= 0,
    )

    if (validEntries.length === 0) {
      toast({
        title: "No Valid Entries",
        description: "Please enter valid GPA (0-10) and credits for at least one student.",
        variant: "destructive",
      })
      return
    }

    const storedToken = localStorage.getItem("token") || localStorage.getItem("authToken")
    if (!storedToken) {
      toast({ title: "Login required", description: "Please sign in again.", variant: "destructive" })
      router.push("/mentor/login")
      return
    }

    setIsSubmitting(true)

    try {
      // Build payloads and submit to backend in parallel
      const newEntries: GPAEntry[] = []

      const requests = validEntries.map(async ([studentEmail, entry]) => {
        const student = students.find((s) => s.email === studentEmail)
        if (!student) return

        // Store GPA to MongoDB via backend
        const res = await fetch(`${API_BASE}/api/gpa`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${storedToken}`,
          },
          body: JSON.stringify({ student: student.id, semester: semesterNumber, gpa: Number.parseFloat(entry.gpa) }),
        })
        if (!res.ok) throw new Error("Failed to save GPA")

        // Keep local UI history as before (includes credits for display only)
        const gpaEntry: GPAEntry = {
          studentEmail,
          studentName: student.name,
          semester: selectedSemester,
          gpa: Number.parseFloat(entry.gpa),
          credits: Number.parseInt(entry.credits),
          enteredBy: userData?.id || userData?.mentorId || "",
          enteredAt: new Date().toISOString(),
          approved: true,
          approvedAt: new Date().toISOString(),
        }

        newEntries.push(gpaEntry)
      })

      await Promise.all(requests)

      // Persist local UI history for mentor records (separate from Mongo)
      const updatedEntries = [...existingEntries, ...newEntries]
      setExistingEntries(updatedEntries)
      if (userData?.id) {
        localStorage.setItem(`mentor_${userData.id}_gpa_entries`, JSON.stringify(updatedEntries))
      }

      toast({
        title: "GPA Entries Submitted Successfully",
        description: `Updated GPA for ${validEntries.length} students in ${selectedSemester}`,
      })

      // Reset form
      setGpaEntries({})
      setSelectedSemester("")
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "Failed to submit GPA entries. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStudentCurrentGPA = (studentEmail: string) => {
    // Kept for UI continuity; current GPA may be fetched from backend later if endpoint exists
    const academicStats = JSON.parse(localStorage.getItem(`student_${studentEmail}_academic_stats`) || "{\"gpa\": null}")
    return academicStats.gpa
  }

  const getStudentEntries = (studentEmail: string) => {
    return existingEntries.filter((entry) => entry.studentEmail === studentEmail)
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const studentsWithEntries = students.filter((student) => gpaEntries[student.email]?.gpa && gpaEntries[student.email]?.credits)
    .length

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
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">GPA Entry & Management</h1>
                <p className="text-sm text-gray-600">Enter and approve student GPA data</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{userData.name}</p>
              <p className="text-xs text-gray-600">{userData.department}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="entry" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="entry">GPA Entry</TabsTrigger>
            <TabsTrigger value="history">Entry History</TabsTrigger>
          </TabsList>

          <TabsContent value="entry" className="space-y-6">
            {/* Semester Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Semester Selection</CardTitle>
                <CardDescription>Select the semester for GPA entry</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester *</Label>
                    <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEMESTERS.map((semester) => (
                          <SelectItem key={semester} value={semester}>
                            {semester}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <div className="text-sm text-gray-600">
                      <p>
                        <strong>Students:</strong> {students.length}
                      </p>
                      <p>
                        <strong>Entries Ready:</strong> {studentsWithEntries}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Students GPA Entry */}
            {selectedSemester && (
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Student GPA Entry - {selectedSemester}</CardTitle>
                      <CardDescription>Enter GPA (0-10 scale) and credits for each student</CardDescription>
                    </div>
                    <Button onClick={handleSubmitGPA} disabled={isSubmitting || studentsWithEntries === 0} className="bg-blue-600 hover:bg-blue-700">
                      <Save className="w-4 h-4 mr-2" />
                      {isSubmitting ? "Submitting..." : `Submit ${studentsWithEntries} Entries`}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {students.length === 0 ? (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No Students Found</h3>
                      <p className="text-gray-500">No students are assigned to you yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {students.map((student) => {
                        const currentGPA = getStudentCurrentGPA(student.email)
                        const studentEntries = getStudentEntries(student.email)
                        const hasCurrentSemesterEntry = studentEntries.some((entry) => entry.semester === selectedSemester)

                        return (
                          <div key={student.email} className="flex items-center justify-between p-4 rounded-lg border bg-white">
                            <div className="flex items-center gap-4">
                              <Avatar>
                                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                                <AvatarFallback>
                                  {student.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium text-gray-900">{student.name}</h4>
                                <p className="text-sm text-gray-600">{student.email}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  {currentGPA !== null && (
                                    <Badge variant="outline" className="text-blue-600 border-blue-600">
                                      Current GPA: {currentGPA}/10.0
                                    </Badge>
                                  )}
                                  {hasCurrentSemesterEntry && (
                                    <Badge variant="outline" className="text-green-600 border-green-600">
                                      {selectedSemester} Already Entered
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="space-y-2">
                                <Label htmlFor={`gpa-${student.email}`} className="text-xs">
                                  GPA (0-10)
                                </Label>
                                <Input
                                  id={`gpa-${student.email}`}
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.01"
                                  placeholder="8.5"
                                  value={gpaEntries[student.email]?.gpa || ""}
                                  onChange={(e) => handleGPAChange(student.email, "gpa", e.target.value)}
                                  className="w-24"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`credits-${student.email}`} className="text-xs">
                                  Credits
                                </Label>
                                <Input
                                  id={`credits-${student.email}`}
                                  type="number"
                                  min="0"
                                  placeholder="24"
                                  value={gpaEntries[student.email]?.credits || ""}
                                  onChange={(e) => handleGPAChange(student.email, "credits", e.target.value)}
                                  className="w-20"
                                />
                              </div>
                              <div className="flex items-center">
                                {gpaEntries[student.email]?.gpa && gpaEntries[student.email]?.credits ? (
                                  <CheckCircle className="w-5 h-5 text-green-600" />
                                ) : (
                                  <AlertTriangle className="w-5 h-5 text-gray-300" />
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>GPA Entry History</CardTitle>
                <CardDescription>View all previously entered GPA data</CardDescription>
              </CardHeader>
              <CardContent>
                {existingEntries.length === 0 ? (
                  <div className="text-center py-12">
                    <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No GPA Entries Yet</h3>
                    <p className="text-gray-500">GPA entries will appear here once you start entering data.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Summary Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <GraduationCap className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-900">{existingEntries.length}</p>
                          <p className="text-sm text-gray-600">Total Entries</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <BookOpen className="w-8 h-8 text-green-500 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-900">
                            {(
                              existingEntries.reduce((sum, entry) => sum + entry.gpa, 0) / existingEntries.length
                            ).toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600">Average GPA</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-900">{existingEntries.reduce((sum, entry) => sum + entry.credits, 0)}</p>
                          <p className="text-sm text-gray-600">Total Credits</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Entries List */}
                    <div className="space-y-3">
                      {existingEntries
                        .sort((a, b) => new Date(b.enteredAt).getTime() - new Date(a.enteredAt).getTime())
                        .map((entry, index) => (
                          <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                            <div className="flex items-center gap-4">
                              <Avatar>
                                <AvatarFallback>
                                  {entry.studentName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium text-gray-900">{entry.studentName}</h4>
                                <p className="text-sm text-gray-600">{entry.semester}</p>
                                <p className="text-xs text-gray-500">Entered: {new Date(entry.enteredAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <p className="text-lg font-bold text-blue-600">{entry.gpa}/10.0</p>
                                <p className="text-sm text-gray-600">{entry.credits} credits</p>
                              </div>
                              <Badge variant="default" className="bg-green-600">
                                Approved
                              </Badge>
                            </div>
                          </div>
                        ))}
                    </div>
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

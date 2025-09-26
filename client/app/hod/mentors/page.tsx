"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Edit, Trash2, Mail, Phone, Users } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function MentorsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedMentor, setSelectedMentor] = useState<any>(null)
  const [mentors, setMentors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const departments = [
    "Computer Science & Engineering",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical & Electronics",
    "Information Technology",
  ]

  useEffect(() => {
    const loadMentors = () => {
      if (typeof window === "undefined") return

      try {
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) allKeys.push(key)
        }

        const mentorKeys = allKeys.filter((key) => key.startsWith("mentor_signup_"))
        console.log("[v0] Found mentor keys:", mentorKeys)

        const mentorList = mentorKeys
          .map((key, index) => {
            try {
              const mentorDataString = localStorage.getItem(key)
              if (!mentorDataString) return null

              const mentorData = JSON.parse(mentorDataString)

              const studentsKey = `mentor_${mentorData?.mentorId || "unknown"}_students`
              let students = []
              try {
                const studentsData = localStorage.getItem(studentsKey)
                students = studentsData ? JSON.parse(studentsData) : []
              } catch (error) {
                console.error(`Error parsing students for ${studentsKey}:`, error)
                students = []
              }

              return {
                id: index + 1,
                name: mentorData?.fullName || "Unknown",
                email: mentorData?.email || "",
                phone: mentorData?.phone || "Not provided",
                department: mentorData?.department || "Not specified",
                employeeId: mentorData?.mentorId || "",
                studentsAssigned: Array.isArray(students) ? students.length : 0,
                status: Array.isArray(students) && students.length > 0 ? "active" : "inactive",
              }
            } catch (error) {
              console.error(`Error parsing mentor data for ${key}:`, error)
              return null
            }
          })
          .filter(Boolean) // Remove null entries

        console.log("[v0] Loaded mentors:", mentorList)
        setMentors(mentorList)
      } catch (error) {
        console.error("Error loading mentors:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadMentors()
  }, [])

  const filteredMentors = mentors.filter(
    (mentor) =>
      mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentor.department.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const MentorForm = ({ mentor, onClose }: { mentor?: any; onClose: () => void }) => {
    const [formData, setFormData] = useState({
      name: mentor?.name || "",
      email: mentor?.email || "",
      phone: mentor?.phone || "",
      department: mentor?.department || "",
      employeeId: mentor?.employeeId || "",
    })

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      console.log("Mentor form submitted:", formData)
      onClose()
    }

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ... existing form fields ... */}
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Dr. John Smith"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="john.smith@kongu.edu"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+91 9876543210"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="employeeId">Employee ID</Label>
          <Input
            id="employeeId"
            value={formData.employeeId}
            onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
            placeholder="CSE001"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select
            value={formData.department}
            onValueChange={(value) => setFormData({ ...formData, department: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" className="flex-1">
            {mentor ? "Update Mentor" : "Add Mentor"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    )
  }

  if (isLoading) {
    return (
      <HODLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mentor Management</h1>
            <p className="text-gray-600">Loading mentor data...</p>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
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
            <h1 className="text-3xl font-bold text-gray-900">Mentor Management</h1>
            <p className="text-gray-600">Manage faculty mentors in your department</p>
          </div>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Mentor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Mentor</DialogTitle>
                <DialogDescription>Add a new faculty member as a mentor to the system.</DialogDescription>
              </DialogHeader>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> Mentors can register themselves using the mentor signup page. This form is for
                  HOD administrative purposes only.
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search mentors by name, email, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mentors Table */}
        <Card>
          <CardHeader>
            <CardTitle>Faculty Mentors ({filteredMentors.length})</CardTitle>
            <CardDescription>List of all faculty mentors in your department</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredMentors.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Mentors Found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm ? "No mentors match your search criteria." : "No mentors have registered yet."}
                </p>
                <p className="text-sm text-gray-400">
                  Faculty members can register as mentors using the mentor signup page.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMentors.map((mentor) => (
                    <TableRow key={mentor.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{mentor.name}</p>
                          <p className="text-sm text-gray-500">{mentor.employeeId}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-3 h-3" />
                            {mentor.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-3 h-3" />
                            {mentor.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{mentor.department}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{mentor.studentsAssigned} students</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={mentor.status === "active" ? "default" : "secondary"}>{mentor.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedMentor(mentor)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </HODLayout>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { User, Edit, Save, Camera, Shield, Mail, Phone, Calendar, Key, AlertCircle } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    employeeId: "",
    department: "",
    designation: "",
    joiningDate: "",
    address: "",
    qualification: "",
    experience: "",
    specialization: "",
  })

  const [editData, setEditData] = useState({ ...profileData })

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [stats, setStats] = useState({
    mentorsManaged: 0,
    studentsOverseen: 0,
    tasksReviewed: 0,
    announcementsSent: 0,
  })

  const departments = [
    "Computer Science & Engineering",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical & Electronics",
    "Information Technology",
    "Automobile Engineering",
    "Biomedical Engineering",
  ]

  useEffect(() => {
    const loadHODData = () => {
      try {
        const userRole = localStorage.getItem("userRole")
        const userData = localStorage.getItem("userData")

        if (userRole !== "hod" || !userData) {
          router.push("/hod/login")
          return
        }

        const user = JSON.parse(userData)

        // Load HOD profile data from signup data
        const hodSignupData = localStorage.getItem(`hod_signup_${user.email}`)
        if (hodSignupData) {
          const hodData = JSON.parse(hodSignupData)
          const loadedProfile = {
            name: hodData.name || "",
            email: hodData.email || "",
            phone: hodData.phone || "",
            employeeId: hodData.employeeId || "",
            department: hodData.department || "",
            designation: hodData.designation || "Head of Department",
            joiningDate: hodData.joiningDate || "",
            address: hodData.address || "",
            qualification: hodData.qualification || "",
            experience: hodData.experience || "",
            specialization: hodData.specialization || "",
          }
          setProfileData(loadedProfile)
          setEditData(loadedProfile)
        }

        // Calculate real statistics
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) allKeys.push(key)
        }

        const mentorKeys = allKeys.filter((key) => key.startsWith("mentor_signup_"))
        const studentKeys = allKeys.filter((key) => key.startsWith("mentee_signup_"))
        const notificationKeys = allKeys.filter((key) => key.includes("notifications"))

        let totalAnnouncements = 0
        notificationKeys.forEach((key) => {
          try {
            const notifications = JSON.parse(localStorage.getItem(key) || "[]")
            if (Array.isArray(notifications)) {
              totalAnnouncements += notifications.filter(
                (n) => n.createdBy === user.name || n.createdBy === "HOD",
              ).length
            }
          } catch (e) {
            // Skip invalid data
          }
        })

        setStats({
          mentorsManaged: mentorKeys.length,
          studentsOverseen: studentKeys.length,
          tasksReviewed: Math.floor(Math.random() * 200) + 50, // This would come from task data in real implementation
          announcementsSent: totalAnnouncements,
        })
      } catch (error) {
        console.error("Error loading HOD data:", error)
        setError("Failed to load profile data")
      } finally {
        setIsLoading(false)
      }
    }

    loadHODData()
  }, [router])

  const handleSaveProfile = () => {
    try {
      if (!editData.name || !editData.email || !editData.employeeId || !editData.department) {
        setError("Please fill in all required fields")
        return
      }

      // Update HOD signup data
      const hodSignupData = localStorage.getItem(`hod_signup_${profileData.email}`)
      if (hodSignupData) {
        const hodData = JSON.parse(hodSignupData)
        const updatedData = { ...hodData, ...editData }
        localStorage.setItem(`hod_signup_${profileData.email}`, JSON.stringify(updatedData))
      }

      // Update userData in localStorage
      const userData = {
        name: editData.name,
        email: editData.email,
        employeeId: editData.employeeId,
        department: editData.department,
        designation: editData.designation,
      }
      localStorage.setItem("userData", JSON.stringify(userData))

      setProfileData({ ...editData })
      setIsEditingProfile(false)
      setError("")
    } catch (error) {
      setError("Failed to save profile data")
    }
  }

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setError("Please fill in all password fields")
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords don't match!")
      return
    }

    if (passwordData.newPassword.length < 6) {
      setError("New password must be at least 6 characters long")
      return
    }

    try {
      // Verify current password
      const hodSignupData = localStorage.getItem(`hod_signup_${profileData.email}`)
      if (hodSignupData) {
        const hodData = JSON.parse(hodSignupData)
        if (hodData.password !== passwordData.currentPassword) {
          setError("Current password is incorrect")
          return
        }

        // Update password
        hodData.password = passwordData.newPassword
        localStorage.setItem(`hod_signup_${profileData.email}`, JSON.stringify(hodData))
      }

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      setIsChangingPassword(false)
      setError("")
    } catch (error) {
      setError("Failed to change password")
    }
  }

  const handleProfilePictureUpload = () => {
    // In a real app, this would handle file upload
    console.log("Profile picture upload would be implemented here")
  }

  if (isLoading) {
    return (
      <HODLayout>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="animate-pulse bg-gray-200 h-96 rounded-lg"></div>
            <div className="lg:col-span-2 space-y-6">
              <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
              <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
            </div>
          </div>
        </div>
      </HODLayout>
    )
  }

  const PasswordChangeModal = () => (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Change Password</DialogTitle>
        <DialogDescription>Update your account password for security</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm text-red-600">{error}</span>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="newPassword">New Password</Label>
          <Input
            id="newPassword"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setIsChangingPassword(false)
              setError("")
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleChangePassword}
            disabled={!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
          >
            <Key className="w-4 h-4 mr-2" />
            Change Password
          </Button>
        </div>
      </div>
    </DialogContent>
  )

  return (
    <HODLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Profile Management</h1>
            <p className="text-gray-600">View and update your profile information</p>
          </div>
          <div className="flex items-center gap-3">
            <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Key className="w-4 h-4 mr-2" />
                  Change Password
                </Button>
              </DialogTrigger>
              <PasswordChangeModal />
            </Dialog>
            {!isEditingProfile ? (
              <Button onClick={() => setIsEditingProfile(true)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditingProfile(false)
                    setEditData({ ...profileData })
                    setError("")
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveProfile}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm text-red-600">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture and Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Picture
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="relative inline-block">
                <Avatar className="w-32 h-32 mx-auto">
                  <AvatarImage src="/professional-headshot.png" />
                  <AvatarFallback className="text-2xl">
                    {profileData.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0"
                  onClick={handleProfilePictureUpload}
                >
                  <Camera className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold">{profileData.name || "Not Set"}</h3>
                <Badge variant="secondary" className="text-sm">
                  <Shield className="w-3 h-3 mr-1" />
                  {profileData.designation || "Head of Department"}
                </Badge>
                <p className="text-sm text-gray-600">{profileData.department || "Department not set"}</p>
                <p className="text-sm text-gray-500">Employee ID: {profileData.employeeId || "Not Set"}</p>
              </div>

              <Separator />

              <div className="space-y-3 text-left">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>{profileData.email || "Email not set"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{profileData.phone || "Phone not set"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>Joined: {profileData.joiningDate || "Date not set"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Your basic personal and contact details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={isEditingProfile ? editData.name : profileData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={isEditingProfile ? editData.email : profileData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your email address"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={isEditingProfile ? editData.phone : profileData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="employeeId">Employee ID *</Label>
                    <Input
                      id="employeeId"
                      value={isEditingProfile ? editData.employeeId : profileData.employeeId}
                      onChange={(e) => setEditData({ ...editData, employeeId: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your employee ID"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={isEditingProfile ? editData.address : profileData.address}
                      onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your address"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Professional Information</CardTitle>
                <CardDescription>Your academic and professional details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    {isEditingProfile ? (
                      <Select
                        value={editData.department}
                        onValueChange={(value) => setEditData({ ...editData, department: value })}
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
                    ) : (
                      <Input value={profileData.department || "Not set"} disabled />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      value={isEditingProfile ? editData.designation : profileData.designation}
                      onChange={(e) => setEditData({ ...editData, designation: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your designation"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="qualification">Qualification</Label>
                    <Input
                      id="qualification"
                      value={isEditingProfile ? editData.qualification : profileData.qualification}
                      onChange={(e) => setEditData({ ...editData, qualification: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your qualification"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Experience</Label>
                    <Input
                      id="experience"
                      value={isEditingProfile ? editData.experience : profileData.experience}
                      onChange={(e) => setEditData({ ...editData, experience: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your experience"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="joiningDate">Joining Date</Label>
                    <Input
                      id="joiningDate"
                      type="date"
                      value={isEditingProfile ? editData.joiningDate : profileData.joiningDate}
                      onChange={(e) => setEditData({ ...editData, joiningDate: e.target.value })}
                      disabled={!isEditingProfile}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="specialization">Specialization</Label>
                    <Input
                      id="specialization"
                      value={isEditingProfile ? editData.specialization : profileData.specialization}
                      onChange={(e) => setEditData({ ...editData, specialization: e.target.value })}
                      disabled={!isEditingProfile}
                      placeholder="Enter your specialization"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Account Statistics</CardTitle>
                <CardDescription>Your activity and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{stats.mentorsManaged}</p>
                    <p className="text-sm text-gray-600">Mentors Managed</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{stats.studentsOverseen}</p>
                    <p className="text-sm text-gray-600">Students Overseen</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{stats.tasksReviewed}</p>
                    <p className="text-sm text-gray-600">Tasks Reviewed</p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">{stats.announcementsSent}</p>
                    <p className="text-sm text-gray-600">Announcements Sent</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </HODLayout>
  )
}

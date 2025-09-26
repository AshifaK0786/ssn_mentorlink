"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Star, Users, MapPin, Phone, Filter, Search, MessageSquare, GraduationCap } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Mentor {
  id: string
  name: string
  email: string
  department: string
  designation: string
  expertise: string
  phone?: string
  officeLocation?: string
  averageRating: number
  totalRatings: number
  ratings: Array<{
    id: number
    studentName: string
    studentEmail: string
    rating: number
    feedback: string
    date: string
  }>
}

export default function BestMentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [filteredMentors, setFilteredMentors] = useState<Mentor[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [ratingFilter, setRatingFilter] = useState("all")
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null)
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false)
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false)
  const [newRating, setNewRating] = useState(5)
  const [newFeedback, setNewFeedback] = useState("")
  const [requestMessage, setRequestMessage] = useState("")
  const [currentUser, setCurrentUser] = useState<any>(null)
  const router = useRouter()
  const { toast } = useToast()

  const departments = [
    "Computer Science & Engineering",
    "Electronics & Communication Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical & Electronics Engineering",
    "Information Technology",
    "Automobile Engineering",
    "Biomedical Engineering",
  ]

  useEffect(() => {
    // Check if user is logged in
    const userRole = localStorage.getItem("userRole")
    const userData = localStorage.getItem("userData")

    if (userData) {
      setCurrentUser(JSON.parse(userData))
    }

    // Load all mentors from localStorage
    const allMentors: Mentor[] = []

    // Get all mentor signup data
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith("mentor_signup_")) {
        const mentorData = JSON.parse(localStorage.getItem(key) || "{}")

        // Load ratings for this mentor
        const mentorRatings = JSON.parse(localStorage.getItem(`mentor_ratings_${mentorData.email}`) || "[]")

        // Calculate average rating
        const totalRatings = mentorRatings.length
        const averageRating =
          totalRatings > 0
            ? mentorRatings.reduce((sum: number, rating: any) => sum + rating.rating, 0) / totalRatings
            : 0

        allMentors.push({
          id: mentorData.mentorId,
          name: mentorData.fullName,
          email: mentorData.email,
          department: mentorData.department,
          designation: mentorData.designation,
          expertise: mentorData.expertise,
          phone: mentorData.phone,
          officeLocation: mentorData.officeLocation,
          averageRating,
          totalRatings,
          ratings: mentorRatings,
        })
      }
    }

    // Sort by average rating (highest first), then by total ratings
    allMentors.sort((a, b) => {
      if (a.averageRating !== b.averageRating) {
        return b.averageRating - a.averageRating
      }
      return b.totalRatings - a.totalRatings
    })

    setMentors(allMentors)
    setFilteredMentors(allMentors)
  }, [])

  useEffect(() => {
    let filtered = mentors

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (mentor) =>
          mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mentor.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mentor.expertise.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter((mentor) => mentor.department === departmentFilter)
    }

    // Rating filter
    if (ratingFilter !== "all") {
      const minRating = Number.parseInt(ratingFilter)
      filtered = filtered.filter((mentor) => mentor.averageRating >= minRating)
    }

    setFilteredMentors(filtered)
  }, [searchTerm, departmentFilter, ratingFilter, mentors])

  const handleRateMentor = () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login as a student to rate mentors.",
        variant: "destructive",
      })
      return
    }

    if (!selectedMentor) return

    const newRatingData = {
      id: Date.now(),
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      rating: newRating,
      feedback: newFeedback,
      date: new Date().toISOString(),
    }

    // Update mentor ratings
    const existingRatings = JSON.parse(localStorage.getItem(`mentor_ratings_${selectedMentor.email}`) || "[]")
    const updatedRatings = [...existingRatings, newRatingData]
    localStorage.setItem(`mentor_ratings_${selectedMentor.email}`, JSON.stringify(updatedRatings))

    // Update local state
    const updatedMentors = mentors.map((mentor) => {
      if (mentor.email === selectedMentor.email) {
        const totalRatings = updatedRatings.length
        const averageRating = updatedRatings.reduce((sum: number, rating: any) => sum + rating.rating, 0) / totalRatings
        return {
          ...mentor,
          ratings: updatedRatings,
          totalRatings,
          averageRating,
        }
      }
      return mentor
    })

    setMentors(updatedMentors)
    setIsRatingDialogOpen(false)
    setNewRating(5)
    setNewFeedback("")

    toast({
      title: "Rating Submitted",
      description: "Thank you for rating this mentor!",
    })
  }

  const handleRequestMentor = () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login as a student to request mentors.",
        variant: "destructive",
      })
      return
    }

    if (!selectedMentor) return

    const requestData = {
      id: Date.now(),
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      studentId: currentUser.rollNumber || currentUser.studentId,
      mentorEmail: selectedMentor.email,
      mentorName: selectedMentor.name,
      message: requestMessage,
      status: "pending",
      date: new Date().toISOString(),
    }

    // Store request for mentor
    const mentorRequests = JSON.parse(localStorage.getItem(`mentor_requests_${selectedMentor.email}`) || "[]")
    mentorRequests.push(requestData)
    localStorage.setItem(`mentor_requests_${selectedMentor.email}`, JSON.stringify(mentorRequests))

    // Store request for student
    const studentRequests = JSON.parse(localStorage.getItem(`student_requests_${currentUser.email}`) || "[]")
    studentRequests.push(requestData)
    localStorage.setItem(`student_requests_${currentUser.email}`, JSON.stringify(studentRequests))

    setIsRequestDialogOpen(false)
    setRequestMessage("")

    toast({
      title: "Request Sent Successfully",
      description: `Your guidance request has been sent to ${selectedMentor.name}.`,
    })
  }

  const renderStars = (rating: number, size: "sm" | "md" | "lg" = "md") => {
    const sizeClass = size === "sm" ? "w-3 h-3" : size === "lg" ? "w-6 h-6" : "w-4 h-4"
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">MentorLink</span>
                <p className="text-xs text-gray-600">Find Best Mentors</p>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              {currentUser ? (
                <div className="text-sm text-gray-600">Welcome, {currentUser.name}</div>
              ) : (
                <Button variant="ghost" asChild>
                  <Link href="/login">Login</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Find Best Mentors</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover top-rated faculty mentors based on student feedback and ratings
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search Mentors</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by name, department, or expertise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rating">Minimum Rating</Label>
                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Ratings" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="3">3+ Stars</SelectItem>
                    <SelectItem value="2">2+ Stars</SelectItem>
                    <SelectItem value="1">1+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setDepartmentFilter("all")
                    setRatingFilter("all")
                  }}
                  className="w-full"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mentors Grid */}
        {filteredMentors.length === 0 ? (
          <Card className="p-12 text-center">
            <CardContent className="p-0">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Mentors Found</h3>
              <p className="text-gray-500">
                {mentors.length === 0 ? "No mentors have registered yet." : "Try adjusting your search filters."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMentors.map((mentor) => (
              <Card key={mentor.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src="/placeholder.svg?height=48&width=48" />
                        <AvatarFallback>
                          {mentor.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{mentor.name}</CardTitle>
                        <CardDescription>{mentor.designation}</CardDescription>
                      </div>
                    </div>
                    {mentor.totalRatings > 0 && (
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                        Top Rated
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Department</p>
                    <p className="text-sm text-gray-600">{mentor.department}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Expertise</p>
                    <p className="text-sm text-gray-600">{mentor.expertise || "Not specified"}</p>
                  </div>

                  {/* Rating Display */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {renderStars(mentor.averageRating)}
                      <span className="text-sm font-medium">
                        {mentor.averageRating > 0 ? mentor.averageRating.toFixed(1) : "No ratings"}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      ({mentor.totalRatings} review{mentor.totalRatings !== 1 ? "s" : ""})
                    </span>
                  </div>

                  {/* Contact Info */}
                  {(mentor.phone || mentor.officeLocation) && (
                    <div className="space-y-1">
                      {mentor.phone && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Phone className="w-3 h-3" />
                          <span>{mentor.phone}</span>
                        </div>
                      )}
                      {mentor.officeLocation && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span>{mentor.officeLocation}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-transparent"
                          onClick={() => setSelectedMentor(mentor)}
                        >
                          View Profile
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-3">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src="/placeholder.svg?height=48&width=48" />
                              <AvatarFallback>
                                {mentor.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div>{mentor.name}</div>
                              <div className="text-sm font-normal text-gray-600">{mentor.designation}</div>
                            </div>
                          </DialogTitle>
                        </DialogHeader>

                        <div className="space-y-6">
                          {/* Basic Info */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-700">Department</p>
                              <p className="text-sm text-gray-600">{mentor.department}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Email</p>
                              <p className="text-sm text-gray-600">{mentor.email}</p>
                            </div>
                          </div>

                          {/* Rating Summary */}
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">Overall Rating</h4>
                              <div className="flex items-center gap-2">
                                {renderStars(mentor.averageRating, "lg")}
                                <span className="text-lg font-bold">
                                  {mentor.averageRating > 0 ? mentor.averageRating.toFixed(1) : "N/A"}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600">
                              Based on {mentor.totalRatings} student review{mentor.totalRatings !== 1 ? "s" : ""}
                            </p>
                          </div>

                          {/* Recent Feedback */}
                          {mentor.ratings.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-3">Recent Feedback</h4>
                              <div className="space-y-3 max-h-60 overflow-y-auto">
                                {mentor.ratings
                                  .slice(-5)
                                  .reverse()
                                  .map((rating) => (
                                    <div key={rating.id} className="border-l-4 border-blue-200 pl-4">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium">{rating.studentName}</span>
                                        <div className="flex items-center gap-1">
                                          {renderStars(rating.rating, "sm")}
                                          <span className="text-xs text-gray-500">
                                            {new Date(rating.date).toLocaleDateString()}
                                          </span>
                                        </div>
                                      </div>
                                      {rating.feedback && <p className="text-sm text-gray-600">{rating.feedback}</p>}
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <Button
                              onClick={() => {
                                setIsRatingDialogOpen(true)
                              }}
                              className="flex-1"
                            >
                              <Star className="w-4 h-4 mr-2" />
                              Rate Mentor
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setIsRequestDialogOpen(true)
                              }}
                              className="flex-1"
                            >
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Request Guidance
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setSelectedMentor(mentor)
                        setIsRequestDialogOpen(true)
                      }}
                    >
                      Request Mentor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Rating Dialog */}
        <Dialog open={isRatingDialogOpen} onOpenChange={setIsRatingDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rate {selectedMentor?.name}</DialogTitle>
              <DialogDescription>Share your experience and help other students find the best mentors</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setNewRating(star)} className="focus:outline-none">
                      <Star
                        className={`w-8 h-8 cursor-pointer transition-colors ${
                          star <= newRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-200"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    ({newRating} star{newRating !== 1 ? "s" : ""})
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Feedback (Optional)</Label>
                <Textarea
                  id="feedback"
                  placeholder="Share your experience with this mentor..."
                  value={newFeedback}
                  onChange={(e) => setNewFeedback(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setIsRatingDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleRateMentor} className="flex-1">
                  Submit Rating
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Request Dialog */}
        <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Guidance from {selectedMentor?.name}</DialogTitle>
              <DialogDescription>Send a request to this mentor for academic guidance</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Describe what kind of guidance you're looking for..."
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setIsRequestDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleRequestMentor} className="flex-1">
                  Send Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

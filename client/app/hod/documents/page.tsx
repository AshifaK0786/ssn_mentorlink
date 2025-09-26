"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Search,
  Download,
  Eye,
  CheckCircle,
  FileText,
  Filter,
  Calendar,
  User,
  Star,
  MessageSquare,
  DownloadCloud,
} from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function DocumentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [mentorFilter, setMentorFilter] = useState("all")
  const [selectedDocuments, setSelectedDocuments] = useState<number[]>([])
  const [selectedDocument, setSelectedDocument] = useState<any>(null)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)

  const [reviewData, setReviewData] = useState({
    rating: 0,
    feedback: "",
    status: "approved",
  })

  const documents = [
    {
      id: 1,
      fileName: "Database_Design_Project.pdf",
      originalName: "Database Design Project - Final Report",
      taskTitle: "Database Design Project",
      studentName: "Arjun Krishnan",
      rollNumber: "21CSE001",
      mentorName: "Dr. Rajesh Kumar",
      department: "Computer Science & Engineering",
      uploadDate: "2024-01-18",
      fileSize: "2.4 MB",
      fileType: "PDF",
      status: "reviewed",
      reviewDate: "2024-01-19",
      reviewedBy: "Dr. Rajesh Kumar",
      rating: 4,
      feedback: "Excellent work with comprehensive documentation. Well-structured database design.",
      downloadUrl: "/documents/db-design-arjun.pdf",
    },
    {
      id: 2,
      fileName: "Circuit_Analysis_Report.docx",
      originalName: "Circuit Analysis and Simulation Report",
      taskTitle: "Circuit Analysis Report",
      studentName: "Priya Nair",
      rollNumber: "21ECE002",
      mentorName: "Prof. Priya Sharma",
      department: "Electronics & Communication",
      uploadDate: "2024-01-21",
      fileSize: "1.8 MB",
      fileType: "DOCX",
      status: "pending",
      reviewDate: null,
      reviewedBy: null,
      rating: null,
      feedback: null,
      downloadUrl: "/documents/circuit-analysis-priya.docx",
    },
    {
      id: 3,
      fileName: "Web_Development_Project.zip",
      originalName: "E-commerce Website Project Files",
      taskTitle: "Web Development Project",
      studentName: "Sneha Reddy",
      rollNumber: "21CSE004",
      mentorName: "Dr. Rajesh Kumar",
      department: "Computer Science & Engineering",
      uploadDate: "2024-01-24",
      fileSize: "15.2 MB",
      fileType: "ZIP",
      status: "reviewed",
      reviewDate: "2024-01-25",
      reviewedBy: "Dr. Rajesh Kumar",
      rating: 3,
      feedback: "Good implementation with room for optimization. Consider improving the UI design.",
      downloadUrl: "/documents/web-project-sneha.zip",
    },
    {
      id: 4,
      fileName: "Machine_Learning_Assignment.ipynb",
      originalName: "ML Classification Model Implementation",
      taskTitle: "Machine Learning Assignment",
      studentName: "Karthik Sharma",
      rollNumber: "21CSE005",
      mentorName: "Dr. Rajesh Kumar",
      department: "Computer Science & Engineering",
      uploadDate: "2024-01-20",
      fileSize: "3.1 MB",
      fileType: "IPYNB",
      status: "pending",
      reviewDate: null,
      reviewedBy: null,
      rating: null,
      feedback: null,
      downloadUrl: "/documents/ml-assignment-karthik.ipynb",
    },
    {
      id: 5,
      fileName: "CAD_Design_Drawing.dwg",
      originalName: "Mechanical Component CAD Design",
      taskTitle: "CAD Design Assignment",
      studentName: "Rahul Sharma",
      rollNumber: "21MECH003",
      mentorName: "Dr. Arun Patel",
      department: "Mechanical Engineering",
      uploadDate: "2024-01-22",
      fileSize: "5.7 MB",
      fileType: "DWG",
      status: "under_review",
      reviewDate: null,
      reviewedBy: null,
      rating: null,
      feedback: null,
      downloadUrl: "/documents/cad-design-rahul.dwg",
    },
  ]

  const mentors = ["All Mentors", "Dr. Rajesh Kumar", "Prof. Priya Sharma", "Dr. Arun Patel"]
  const fileTypes = ["All Types", "PDF", "DOCX", "ZIP", "IPYNB", "DWG", "JPG", "PNG"]

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.taskTitle.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || doc.status === statusFilter
    const matchesType = typeFilter === "all" || doc.fileType === typeFilter
    const matchesMentor = mentorFilter === "all" || mentorFilter === "All Mentors" || doc.mentorName === mentorFilter

    return matchesSearch && matchesStatus && matchesType && matchesMentor
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "reviewed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "under_review":
        return "bg-blue-100 text-blue-700"
      case "rejected":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case "PDF":
        return "bg-red-100 text-red-700"
      case "DOCX":
        return "bg-blue-100 text-blue-700"
      case "ZIP":
        return "bg-purple-100 text-purple-700"
      case "IPYNB":
        return "bg-orange-100 text-orange-700"
      case "DWG":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const handleDownloadDocument = (doc: any) => {
    console.log(`Downloading document: ${doc.downloadUrl}`)
    // Simulate document download
    const link = document.createElement("a")
    link.href = doc.downloadUrl
    link.download = doc.fileName
    link.click()
  }

  const handleBulkDownload = () => {
    selectedDocuments.forEach((docId) => {
      const doc = documents.find((d) => d.id === docId)
      if (doc) {
        handleDownloadDocument(doc)
      }
    })
  }

  const handleReviewDocument = () => {
    console.log("Reviewing document:", selectedDocument.id, reviewData)
    setIsReviewModalOpen(false)
    setReviewData({ rating: 0, feedback: "", status: "approved" })
    // In a real app, this would update the document status
  }

  const handleSelectDocument = (docId: number, checked: boolean) => {
    if (checked) {
      setSelectedDocuments([...selectedDocuments, docId])
    } else {
      setSelectedDocuments(selectedDocuments.filter((id) => id !== docId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedDocuments(filteredDocuments.map((doc) => doc.id))
    } else {
      setSelectedDocuments([])
    }
  }

  const ReviewModal = ({ document }: { document: any }) => (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Review Document</DialogTitle>
        <DialogDescription>Provide feedback and rating for the submitted document</DialogDescription>
      </DialogHeader>
      <div className="space-y-6">
        {/* Document Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium mb-2">Document Details</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <p>
              <strong>File:</strong> {document?.fileName}
            </p>
            <p>
              <strong>Student:</strong> {document?.studentName}
            </p>
            <p>
              <strong>Task:</strong> {document?.taskTitle}
            </p>
            <p>
              <strong>Uploaded:</strong> {document?.uploadDate}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-2">
          <Label>Rating</Label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Button
                key={star}
                variant="ghost"
                size="sm"
                className="p-1"
                onClick={() => setReviewData({ ...reviewData, rating: star })}
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= reviewData.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  }`}
                />
              </Button>
            ))}
            <span className="text-sm text-gray-600 ml-2">
              {reviewData.rating > 0 ? `${reviewData.rating}/5` : "No rating"}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label>Review Status</Label>
          <Select value={reviewData.status} onValueChange={(value) => setReviewData({ ...reviewData, status: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="needs_revision">Needs Revision</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Feedback */}
        <div className="space-y-2">
          <Label htmlFor="feedback">Feedback</Label>
          <Textarea
            id="feedback"
            placeholder="Provide detailed feedback for the student..."
            rows={4}
            value={reviewData.feedback}
            onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsReviewModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleReviewDocument} disabled={!reviewData.feedback}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Submit Review
          </Button>
        </div>
      </div>
    </DialogContent>
  )

  const PreviewModal = ({ document }: { document: any }) => (
    <DialogContent className="max-w-4xl max-h-[80vh]">
      <DialogHeader>
        <DialogTitle>{document?.originalName}</DialogTitle>
        <DialogDescription>Document preview and details</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <strong>Student:</strong> {document?.studentName}
          </div>
          <div>
            <strong>File Type:</strong> {document?.fileType}
          </div>
          <div>
            <strong>Size:</strong> {document?.fileSize}
          </div>
        </div>

        {/* Preview Area */}
        <div className="border rounded-lg p-8 bg-gray-50 text-center min-h-[400px] flex items-center justify-center">
          <div className="space-y-4">
            <FileText className="w-16 h-16 text-gray-400 mx-auto" />
            <p className="text-gray-600">Preview not available for {document?.fileType} files</p>
            <p className="text-sm text-gray-500">Click download to view the full document</p>
            <Button onClick={() => handleDownloadDocument(document)}>
              <Download className="w-4 h-4 mr-2" />
              Download Document
            </Button>
          </div>
        </div>

        {document?.status === "reviewed" && (
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Review Completed
            </h4>
            <div className="text-sm space-y-1">
              <p>
                <strong>Reviewed by:</strong> {document.reviewedBy}
              </p>
              <p>
                <strong>Date:</strong> {document.reviewDate}
              </p>
              <p>
                <strong>Rating:</strong> {document.rating}/5 stars
              </p>
              <p>
                <strong>Feedback:</strong> {document.feedback}
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => setIsPreviewModalOpen(false)}>
            Close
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
            <h1 className="text-3xl font-bold text-gray-900">Document Review & Export</h1>
            <p className="text-gray-600">Review and manage all submitted documents</p>
          </div>
          <div className="flex items-center gap-3">
            {selectedDocuments.length > 0 && (
              <Button variant="outline" onClick={handleBulkDownload}>
                <DownloadCloud className="w-4 h-4 mr-2" />
                Download Selected ({selectedDocuments.length})
              </Button>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Documents</p>
                  <p className="text-3xl font-bold text-gray-900">{documents.length}</p>
                </div>
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Review</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {documents.filter((d) => d.status === "pending").length}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Reviewed</p>
                  <p className="text-3xl font-bold text-green-600">
                    {documents.filter((d) => d.status === "reviewed").length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Under Review</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {documents.filter((d) => d.status === "under_review").length}
                  </p>
                </div>
                <User className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="File Type" />
                </SelectTrigger>
                <SelectContent>
                  {fileTypes.map((type) => (
                    <SelectItem key={type} value={type === "All Types" ? "all" : type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={mentorFilter} onValueChange={setMentorFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Mentor" />
                </SelectTrigger>
                <SelectContent>
                  {mentors.map((mentor) => (
                    <SelectItem key={mentor} value={mentor === "All Mentors" ? "all" : mentor}>
                      {mentor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                  setTypeFilter("all")
                  setMentorFilter("all")
                }}
              >
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Documents Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Documents ({filteredDocuments.length})</CardTitle>
            <CardDescription>Review, download, and manage submitted documents</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedDocuments.length === filteredDocuments.length && filteredDocuments.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Document Details</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Mentor</TableHead>
                  <TableHead>Upload Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedDocuments.includes(doc.id)}
                        onCheckedChange={(checked) => handleSelectDocument(doc.id, checked as boolean)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{doc.originalName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getFileTypeColor(doc.fileType)} variant="outline">
                            {doc.fileType}
                          </Badge>
                          <span className="text-xs text-gray-500">{doc.fileSize}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{doc.taskTitle}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{doc.studentName}</p>
                        <p className="text-sm text-gray-500">{doc.rollNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{doc.mentorName}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{doc.uploadDate}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(doc.status)}>{doc.status.replace("_", " ")}</Badge>
                    </TableCell>
                    <TableCell>
                      {doc.status === "reviewed" ? (
                        <div className="flex items-center gap-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= (doc.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500">({doc.rating}/5)</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Not reviewed</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog open={isPreviewModalOpen} onOpenChange={setIsPreviewModalOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedDocument(doc)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <PreviewModal document={selectedDocument} />
                        </Dialog>

                        <Button variant="outline" size="sm" onClick={() => handleDownloadDocument(doc)}>
                          <Download className="w-4 h-4" />
                        </Button>

                        {doc.status !== "reviewed" && (
                          <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
                            <DialogTrigger asChild>
                              <Button size="sm" onClick={() => setSelectedDocument(doc)}>
                                <MessageSquare className="w-4 h-4 mr-1" />
                                Review
                              </Button>
                            </DialogTrigger>
                            <ReviewModal document={selectedDocument} />
                          </Dialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </HODLayout>
  )
}

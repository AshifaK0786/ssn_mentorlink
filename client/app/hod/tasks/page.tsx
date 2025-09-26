"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { Search, Filter, Download, Eye, CheckCircle, FileText, Calendar, User } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function TasksPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [mentorFilter, setMentorFilter] = useState("all")
  const [teamFilter, setTeamFilter] = useState("all")
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [tasks, setTasks] = useState<any[]>([])
  const [mentors, setMentors] = useState<string[]>(["All Mentors"])
  const [teams, setTeams] = useState<string[]>(["All Teams"])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const allTasks: any[] = []
        const mentorSet = new Set<string>()
        const teamSet = new Set<string>()

        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (!key) continue

          if (key.startsWith("team_") && key.endsWith("_tasks")) {
            try {
              const teamTasks = JSON.parse(localStorage.getItem(key) || "[]")
              teamTasks.forEach((task: any) => {
                if (task) {
                  allTasks.push({
                    id: task.id || Math.random(),
                    title: task.title || "Untitled Task",
                    description: task.description || "No description",
                    assignedBy: task.assignedBy || "Unknown Mentor",
                    assignedTo: task.assignedTo || "Unknown Student",
                    rollNumber: task.rollNumber || "N/A",
                    teamId: task.teamId || key.split("_")[1],
                    department: task.department || "Unknown Department",
                    dueDate: task.dueDate || new Date().toISOString().split("T")[0],
                    submittedDate: task.submittedDate || null,
                    status: task.status || "pending",
                    priority: task.priority || "medium",
                    documentUrl: task.documentUrl || null,
                    documentType: task.documentType || null,
                    reviewed: task.reviewed || false,
                    reviewedBy: task.reviewedBy || null,
                    reviewDate: task.reviewDate || null,
                    feedback: task.feedback || null,
                    grade: task.grade || null,
                  })

                  if (task.assignedBy) mentorSet.add(task.assignedBy)
                  if (task.teamId) teamSet.add(task.teamId)
                }
              })
            } catch (error) {
              console.error("Error parsing team tasks:", error)
            }
          }

          if (key.startsWith("mentor_signup_")) {
            try {
              const mentorData = JSON.parse(localStorage.getItem(key) || "{}")
              if (mentorData.name) {
                mentorSet.add(mentorData.name)
              }
            } catch (error) {
              console.error("Error parsing mentor data:", error)
            }
          }
        }

        setTasks(allTasks)
        setMentors(["All Mentors", ...Array.from(mentorSet)])
        setTeams(["All Teams", ...Array.from(teamSet)])
      } catch (error) {
        console.error("Error loading tasks data:", error)
      } finally {
        setIsLoading(false)
      }
    }
  }, [])

  if (isLoading) {
    return (
      <HODLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading tasks...</p>
          </div>
        </div>
      </HODLayout>
    )
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesMentor = mentorFilter === "all" || mentorFilter === "All Mentors" || task.assignedBy === mentorFilter
    const matchesTeam = teamFilter === "all" || teamFilter === "All Teams" || task.teamId === teamFilter

    return matchesSearch && matchesStatus && matchesMentor && matchesTeam
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "overdue":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700"
      case "medium":
        return "bg-yellow-100 text-yellow-700"
      case "low":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const handleDownloadDocument = (task: any) => {
    if (task.documentUrl) {
      console.log(`Downloading document: ${task.documentUrl}`)
      const link = document.createElement("a")
      link.href = task.documentUrl
      link.download = `${task.title}-${task.assignedTo}.${task.documentType.toLowerCase()}`
      link.click()
    }
  }

  const handleMarkAsReviewed = (taskId: number) => {
    console.log(`Marking task ${taskId} as reviewed`)
    // In a real app, this would update the database
  }

  const TaskDetailsModal = ({ task, onClose }: { task: any; onClose: () => void }) => {
    if (!task) return null;

    return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Task Details</DialogTitle>
        <DialogDescription>Complete information about the selected task</DialogDescription>
      </DialogHeader>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Task Title</h4>
            <p className="font-medium">{task.title}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Status</h4>
            <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Assigned By</h4>
            <p>{task.assignedBy}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Assigned To</h4>
            <p>
              {task.assignedTo} ({task.rollNumber})
            </p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Team</h4>
            <p>{task.teamId}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Priority</h4>
            <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Due Date</h4>
            <p>{task.dueDate}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Submitted Date</h4>
            <p>{task.submittedDate || "Not submitted"}</p>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-gray-600 mb-1">Description</h4>
          <p className="text-sm bg-gray-50 p-3 rounded">{task.description}</p>
        </div>

        {task.documentUrl && (
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-2">Submitted Document</h4>
            <div className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="text-sm">
                  {task.title}.{task.documentType.toLowerCase()}
                </span>
                <Badge variant="outline">{task.documentType}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => handleDownloadDocument(task)}>
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
                {!task.reviewed && (
                  <Button size="sm" onClick={() => handleMarkAsReviewed(task.id)}>
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Mark Reviewed
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {task.reviewed && (
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-2">Review Details</h4>
            <div className="bg-green-50 p-3 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Reviewed by: {task.reviewedBy}</span>
                <span className="text-sm text-gray-600">Date: {task.reviewDate}</span>
              </div>
              {task.grade && (
                <div className="text-sm">
                  <strong>Grade:</strong> {task.grade}
                </div>
              )}
              {task.feedback && (
                <div className="text-sm">
                  <strong>Feedback:</strong> {task.feedback}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </DialogContent>
    );
  }

  return (
    <HODLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task & Project Monitoring</h1>
          <p className="text-gray-600">Monitor all tasks assigned across your department</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                  <p className="text-3xl font-bold text-gray-900">{tasks.length}</p>
                </div>
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-3xl font-bold text-green-600">
                    {tasks.filter((t) => t.status === "completed").length}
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
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {tasks.filter((t) => t.status === "pending").length}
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
                  <p className="text-sm font-medium text-gray-600">Overdue</p>
                  <p className="text-3xl font-bold text-red-600">
                    {tasks.filter((t) => t.status === "overdue").length}
                  </p>
                </div>
                <User className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search tasks..."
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
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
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

              <Select value={teamFilter} onValueChange={setTeamFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Team" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team) => (
                    <SelectItem key={team} value={team === "All Teams" ? "all" : team}>
                      {team}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                  setMentorFilter("all")
                  setTeamFilter("all")
                }}
              >
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All Tasks ({filteredTasks.length})</CardTitle>
            <CardDescription>Complete list of tasks with filtering and document access</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task Details</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Mentor</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-gray-500">Team: {task.teamId}</p>
                        <Badge className={getPriorityColor(task.priority)} variant="outline">
                          {task.priority}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{task.assignedTo}</p>
                        <p className="text-sm text-gray-500">{task.rollNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{task.assignedBy}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{task.dueDate}</p>
                        {task.submittedDate && <p className="text-xs text-gray-500">Submitted: {task.submittedDate}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {task.documentUrl ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{task.documentType}</Badge>
                          {task.reviewed && <CheckCircle className="w-4 h-4 text-green-600" />}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">No document</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedTask(task)}>
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <TaskDetailsModal task={selectedTask} onClose={() => setIsTaskModalOpen(false)} />
                        </Dialog>

                        {task.documentUrl && (
                          <Button variant="outline" size="sm" onClick={() => handleDownloadDocument(task)}>
                            <Download className="w-4 h-4" />
                          </Button>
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

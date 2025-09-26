"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, Clock, Send, UserX, Calendar } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function EscalationsPage() {
  const [selectedEscalation, setSelectedEscalation] = useState<any>(null)
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false)
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false)
  const [escalations, setEscalations] = useState<any[]>([])
  const [mentors, setMentors] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const overdueTasksData: any[] = []
        const mentorSet = new Set<string>()

        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (!key) continue

          if (key.startsWith("team_") && key.endsWith("_tasks")) {
            try {
              const teamTasks = JSON.parse(localStorage.getItem(key) || "[]")
              teamTasks.forEach((task: any) => {
                if (task && task.status === "overdue") {
                  const dueDate = new Date(task.dueDate || Date.now())
                  const today = new Date()
                  const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

                  overdueTasksData.push({
                    id: task.id || Math.random(),
                    taskTitle: task.title || "Untitled Task",
                    student: task.assignedTo || "Unknown Student",
                    rollNumber: task.rollNumber || "N/A",
                    mentor: task.assignedBy || "Unknown Mentor",
                    teamId: task.teamId || key.split("_")[1],
                    dueDate: task.dueDate || new Date().toISOString().split("T")[0],
                    daysOverdue: Math.max(daysOverdue, 1),
                    priority: task.priority || "medium",
                    status: "overdue",
                    description: task.description || "No description available",
                  })

                  if (task.assignedBy) mentorSet.add(task.assignedBy)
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

        setEscalations(overdueTasksData)
        setMentors(Array.from(mentorSet))
      } catch (error) {
        console.error("Error loading escalations data:", error)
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
            <p className="mt-2 text-gray-600">Loading escalations...</p>
          </div>
        </div>
      </HODLayout>
    )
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

  const ReminderModal = ({ escalation, onClose }: { escalation: any; onClose: () => void }) => {
    const [reminderMessage, setReminderMessage] = useState("")

    const handleSendReminder = () => {
      console.log("Sending reminder:", { escalation, message: reminderMessage })
      onClose()
    }

    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Reminder</DialogTitle>
          <DialogDescription>Send a reminder to the student and mentor about the overdue task.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Task Details</h4>
            <p className="text-sm">
              <strong>Task:</strong> {escalation?.taskTitle}
            </p>
            <p className="text-sm">
              <strong>Student:</strong> {escalation?.student}
            </p>
            <p className="text-sm">
              <strong>Mentor:</strong> {escalation?.mentor}
            </p>
            <p className="text-sm">
              <strong>Days Overdue:</strong> {escalation?.daysOverdue}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Reminder Message</Label>
            <Textarea
              id="message"
              placeholder="Enter your reminder message..."
              value={reminderMessage}
              onChange={(e) => setReminderMessage(e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSendReminder} className="flex-1">
              <Send className="w-4 h-4 mr-2" />
              Send Reminder
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    )
  }

  const ReassignModal = ({ escalation, onClose }: { escalation: any; onClose: () => void }) => {
    const [selectedMentor, setSelectedMentor] = useState("")
    const [reassignReason, setReassignReason] = useState("")

    const handleReassign = () => {
      console.log("Reassigning task:", { escalation, newMentor: selectedMentor, reason: reassignReason })
      onClose()
    }

    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reassign Task</DialogTitle>
          <DialogDescription>Reassign this task to another mentor.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Current Assignment</h4>
            <p className="text-sm">
              <strong>Task:</strong> {escalation?.taskTitle}
            </p>
            <p className="text-sm">
              <strong>Student:</strong> {escalation?.student}
            </p>
            <p className="text-sm">
              <strong>Current Mentor:</strong> {escalation?.mentor}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newMentor">New Mentor</Label>
            <Select value={selectedMentor} onValueChange={setSelectedMentor}>
              <SelectTrigger>
                <SelectValue placeholder="Select a mentor" />
              </SelectTrigger>
              <SelectContent>
                {mentors
                  .filter((mentor) => mentor !== escalation?.mentor)
                  .map((mentor) => (
                    <SelectItem key={mentor} value={mentor}>
                      {mentor}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Reassignment</Label>
            <Textarea
              id="reason"
              placeholder="Enter reason for reassignment..."
              value={reassignReason}
              onChange={(e) => setReassignReason(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleReassign} className="flex-1" disabled={!selectedMentor}>
              <UserX className="w-4 h-4 mr-2" />
              Reassign Task
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    )
  }

  return (
    <HODLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Escalations</h1>
          <p className="text-gray-600">Manage overdue tasks and student issues</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Escalations</p>
                  <p className="text-3xl font-bold text-red-600">{escalations.length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">High Priority</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {escalations.filter((e) => e.priority === "high").length}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Days Overdue</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {escalations.length > 0
                      ? Math.round(escalations.reduce((acc, e) => acc + (e.daysOverdue || 0), 0) / escalations.length)
                      : 0}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Escalations Table */}
        <Card>
          <CardHeader>
            <CardTitle>Overdue Tasks</CardTitle>
            <CardDescription>Tasks that require immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task Details</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Mentor</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {escalations.map((escalation) => (
                  <TableRow key={escalation.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{escalation.taskTitle}</p>
                        <p className="text-sm text-gray-500 mt-1">{escalation.description}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{escalation.student}</p>
                        <p className="text-sm text-gray-500">{escalation.rollNumber}</p>
                        <p className="text-sm text-gray-500">Team: {escalation.teamId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{escalation.mentor}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{escalation.dueDate}</p>
                        <Badge variant="destructive" className="mt-1">
                          {escalation.daysOverdue} days overdue
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(escalation.priority)}>{escalation.priority}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog open={isReminderModalOpen} onOpenChange={setIsReminderModalOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedEscalation(escalation)}>
                              <Send className="w-4 h-4 mr-1" />
                              Remind
                            </Button>
                          </DialogTrigger>
                          <ReminderModal
                            escalation={selectedEscalation}
                            onClose={() => setIsReminderModalOpen(false)}
                          />
                        </Dialog>

                        <Dialog open={isReassignModalOpen} onOpenChange={setIsReassignModalOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedEscalation(escalation)}>
                              <UserX className="w-4 h-4 mr-1" />
                              Reassign
                            </Button>
                          </DialogTrigger>
                          <ReassignModal
                            escalation={selectedEscalation}
                            onClose={() => setIsReassignModalOpen(false)}
                          />
                        </Dialog>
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

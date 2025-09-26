"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Bell, Send, Users, MessageSquare, Calendar, Eye, Trash2 } from "lucide-react"
import HODLayout from "@/components/hod/hod-layout"

export default function NotificationsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<any>(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])

  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    targetAudience: "all",
    priority: "medium",
    scheduledDate: "",
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-700"
      case "scheduled":
        return "bg-blue-100 text-blue-700"
      case "draft":
        return "bg-gray-100 text-gray-700"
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

  const getAudienceColor = (audience: string) => {
    switch (audience) {
      case "mentors":
        return "bg-blue-100 text-blue-700"
      case "mentees":
        return "bg-purple-100 text-purple-700"
      case "all":
        return "bg-gray-100 text-gray-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  useEffect(() => {
    const loadNotifications = () => {
      try {
        const userData = localStorage.getItem("userData")
        if (!userData) return

        const user = JSON.parse(userData)

        // Load notifications created by this HOD
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) allKeys.push(key)
        }

        const notificationKeys = allKeys.filter((key) => key.includes("notifications"))
        const allNotifications: any[] = []

        notificationKeys.forEach((key) => {
          try {
            const notifications = JSON.parse(localStorage.getItem(key) || "[]")
            if (Array.isArray(notifications)) {
              notifications.forEach((notification) => {
                if (
                  notification.createdBy === user.name ||
                  notification.createdBy === "HOD" ||
                  notification.createdBy === "Dr. HOD Admin"
                ) {
                  allNotifications.push({
                    ...notification,
                    createdBy: user.name, // Update creator name to current HOD
                  })
                }
              })
            }
          } catch (e) {
            // Skip invalid data
          }
        })

        setNotifications(allNotifications)
      } catch (error) {
        console.error("Error loading notifications:", error)
      }
    }

    loadNotifications()
  }, [])

  const handleCreateNotification = () => {
    try {
      const userData = localStorage.getItem("userData")
      if (!userData) return

      const user = JSON.parse(userData)

      // Create notification object
      const notification = {
        id: Date.now(),
        title: newNotification.title,
        message: newNotification.message,
        targetAudience: newNotification.targetAudience,
        priority: newNotification.priority,
        createdDate: new Date().toISOString().split("T")[0],
        scheduledDate: newNotification.scheduledDate || new Date().toISOString().split("T")[0],
        status: newNotification.scheduledDate ? "scheduled" : "sent",
        recipients: 0,
        readCount: 0,
        createdBy: user.name, // Use actual HOD name instead of default
      }

      // Calculate recipients based on target audience
      const allKeys = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) allKeys.push(key)
      }

      let recipientCount = 0
      if (newNotification.targetAudience === "mentors") {
        recipientCount = allKeys.filter((key) => key.startsWith("mentor_signup_")).length
      } else if (newNotification.targetAudience === "mentees") {
        recipientCount = allKeys.filter((key) => key.startsWith("mentee_signup_")).length
      } else {
        recipientCount = allKeys.filter(
          (key) => key.startsWith("mentor_signup_") || key.startsWith("mentee_signup_"),
        ).length
      }

      notification.recipients = recipientCount

      // Add to all relevant notification arrays
      if (newNotification.targetAudience === "mentors" || newNotification.targetAudience === "all") {
        const mentorKeys = allKeys.filter((key) => key.startsWith("mentor_") && key.endsWith("_notifications"))
        mentorKeys.forEach((key) => {
          const notifications = JSON.parse(localStorage.getItem(key) || "[]")
          notifications.unshift(notification)
          localStorage.setItem(key, JSON.stringify(notifications))
        })
      }

      if (newNotification.targetAudience === "mentees" || newNotification.targetAudience === "all") {
        const studentKeys = allKeys.filter((key) => key.startsWith("student_") && key.endsWith("_notifications"))
        studentKeys.forEach((key) => {
          const notifications = JSON.parse(localStorage.getItem(key) || "[]")
          notifications.unshift(notification)
          localStorage.setItem(key, JSON.stringify(notifications))
        })
      }

      setIsCreateModalOpen(false)
      setNewNotification({
        title: "",
        message: "",
        targetAudience: "all",
        priority: "medium",
        scheduledDate: "",
      })

      // Reload notifications
      window.location.reload()
    } catch (error) {
      console.error("Error creating notification:", error)
    }
  }

  const handleDeleteNotification = (id: number) => {
    console.log("Deleting notification:", id)
    // In a real app, this would delete the notification
  }

  const CreateNotificationModal = () => (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Create New Announcement</DialogTitle>
        <DialogDescription>Send announcements to mentors, mentees, or all users</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Announcement Title</Label>
            <Input
              id="title"
              placeholder="Enter announcement title"
              value={newNotification.title}
              onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={newNotification.priority}
              onValueChange={(value) => setNewNotification({ ...newNotification, priority: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low Priority</SelectItem>
                <SelectItem value="medium">Medium Priority</SelectItem>
                <SelectItem value="high">High Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="audience">Target Audience</Label>
            <Select
              value={newNotification.targetAudience}
              onValueChange={(value) => setNewNotification({ ...newNotification, targetAudience: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="mentors">Mentors Only</SelectItem>
                <SelectItem value="mentees">Mentees Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduledDate">Schedule Date (Optional)</Label>
            <Input
              id="scheduledDate"
              type="datetime-local"
              value={newNotification.scheduledDate}
              onChange={(e) => setNewNotification({ ...newNotification, scheduledDate: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            placeholder="Enter your announcement message..."
            rows={6}
            value={newNotification.message}
            onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateNotification} disabled={!newNotification.title || !newNotification.message}>
            <Send className="w-4 h-4 mr-2" />
            {newNotification.scheduledDate ? "Schedule" : "Send Now"}
          </Button>
        </div>
      </div>
    </DialogContent>
  )

  const ViewNotificationModal = ({ notification }: { notification: any }) => (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{notification?.title}</DialogTitle>
        <DialogDescription>Notification details and delivery status</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Status</h4>
            <Badge className={getStatusColor(notification?.status)}>{notification?.status}</Badge>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Priority</h4>
            <Badge className={getPriorityColor(notification?.priority)}>{notification?.priority}</Badge>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Target Audience</h4>
            <Badge className={getAudienceColor(notification?.targetAudience)}>
              {notification?.targetAudience === "all"
                ? "All Users"
                : notification?.targetAudience === "mentors"
                  ? "Mentors Only"
                  : "Mentees Only"}
            </Badge>
          </div>
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Created Date</h4>
            <p className="text-sm">{notification?.createdDate}</p>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-gray-600 mb-1">Message</h4>
          <div className="bg-gray-50 p-3 rounded text-sm">{notification?.message}</div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded">
            <p className="text-2xl font-bold text-blue-600">{notification?.recipients}</p>
            <p className="text-sm text-gray-600">Recipients</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded">
            <p className="text-2xl font-bold text-green-600">{notification?.readCount}</p>
            <p className="text-sm text-gray-600">Read</p>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded">
            <p className="text-2xl font-bold text-yellow-600">
              {Math.round((notification?.readCount / notification?.recipients) * 100)}%
            </p>
            <p className="text-sm text-gray-600">Read Rate</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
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
            <h1 className="text-3xl font-bold text-gray-900">Notifications & Announcements</h1>
            <p className="text-gray-600">Send announcements and manage communications</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Bell className="w-4 h-4 mr-2" />
                Create Announcement
              </Button>
            </DialogTrigger>
            <CreateNotificationModal />
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Sent</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {notifications.filter((n) => n.status === "sent").length}
                  </p>
                </div>
                <Send className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Scheduled</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {notifications.filter((n) => n.status === "scheduled").length}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Recipients</p>
                  <p className="text-3xl font-bold text-green-600">
                    {notifications.reduce((acc, n) => acc + n.recipients, 0)}
                  </p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Read Rate</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {Math.round(
                      (notifications.reduce((acc, n) => acc + n.readCount / n.recipients, 0) / notifications.length) *
                        100,
                    )}
                    %
                  </p>
                </div>
                <MessageSquare className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notifications Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Announcements ({notifications.length})</CardTitle>
            <CardDescription>Manage your announcements and track delivery status</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title & Message</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Delivery Stats</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notifications.map((notification) => (
                  <TableRow key={notification.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{notification.title}</p>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{notification.message}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getAudienceColor(notification.targetAudience)}>
                        {notification.targetAudience === "all"
                          ? "All Users"
                          : notification.targetAudience === "mentors"
                            ? "Mentors"
                            : "Mentees"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(notification.priority)}>{notification.priority}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(notification.status)}>{notification.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>
                          {notification.readCount}/{notification.recipients} read
                        </p>
                        <p className="text-gray-500">
                          {Math.round((notification.readCount / notification.recipients) * 100)}% rate
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{notification.createdDate}</p>
                        {notification.scheduledDate !== notification.createdDate && (
                          <p className="text-gray-500">Scheduled: {notification.scheduledDate}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedNotification(notification)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <ViewNotificationModal notification={selectedNotification} />
                        </Dialog>

                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 bg-transparent"
                          onClick={() => handleDeleteNotification(notification.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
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

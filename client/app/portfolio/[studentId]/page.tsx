"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Award,
  Calendar,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Star,
  Trophy,
  Users,
  Download,
  ArrowLeft,
  Edit,
  Plus,
  Share,
  Printer,
  Eye,
  Settings,
  X,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"

interface Achievement {
  id: string
  type: "seminar" | "certification" | "club" | "internship" | "project" | "competition"
  title: string
  description: string
  date: string
  status: "pending" | "approved" | "rejected"
  documents?: string[]
  points: number
}

interface Project {
  id: string
  title: string
  description: string
  technologies: string[]
  githubUrl?: string
  liveUrl?: string
  imageUrl?: string
  category: "web" | "mobile" | "ai" | "data" | "other"
  featured?: boolean
}

interface PortfolioSettings {
  theme: "dark" | "light" | "blue" | "green"
  showContact: boolean
  showProjects: boolean
  showAchievements: boolean
  showExperience: boolean
  customBio?: string
  socialLinks?: {
    github?: string
    linkedin?: string
    website?: string
    twitter?: string
  }
}

export default function StudentPortfolio() {
  const params = useParams()
  const router = useRouter()
  const [studentData, setStudentData] = useState<any>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [activeSection, setActiveSection] = useState("about")
  const [isOwner, setIsOwner] = useState(false)
  const [portfolioSettings, setPortfolioSettings] = useState<PortfolioSettings>({
    theme: "dark",
    showContact: true,
    showProjects: true,
    showAchievements: true,
    showExperience: true,
  })
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [newProject, setNewProject] = useState<Partial<Project>>({
    title: "",
    description: "",
    technologies: [],
    category: "web",
  })

  useEffect(() => {
    const studentId = params.studentId as string
    const currentUser = localStorage.getItem("userData")
    const currentUserRole = localStorage.getItem("userRole")

    // Check if current user is the owner of this portfolio
    if (currentUser && currentUserRole === "student") {
      const user = JSON.parse(currentUser)
      setIsOwner(user.email === studentId)
    }

    // Load student data from localStorage
    const allStudents = JSON.parse(localStorage.getItem("all_students") || "[]")
    const student = allStudents.find((s: any) => s.email === studentId || s.rollNumber === studentId)

    if (!student) {
      // Try to find by mentor's students
      const mentorData = localStorage.getItem("userData")
      if (mentorData) {
        const mentor = JSON.parse(mentorData)
        const mentorStudents = JSON.parse(localStorage.getItem(`mentor_${mentor.mentorId}_students`) || "[]")
        const foundStudent = mentorStudents.find((s: any) => s.email === studentId || s.rollNumber === studentId)
        if (foundStudent) {
          setStudentData(foundStudent)
        }
      }
    } else {
      setStudentData(student)
    }

    // Load student's achievements
    const studentStats = JSON.parse(
      localStorage.getItem(`student_${studentId}_academic_stats`) || '{"achievements": []}',
    )
    setAchievements(studentStats.achievements || [])

    // Load portfolio settings
    const settings = JSON.parse(
      localStorage.getItem(`student_${studentId}_portfolio_settings`) || JSON.stringify(portfolioSettings),
    )
    setPortfolioSettings(settings)

    // Load projects
    const studentProjects = JSON.parse(localStorage.getItem(`student_${studentId}_projects`) || "[]")

    if (studentProjects.length === 0) {
      // Generate sample projects
      const sampleProjects: Project[] = [
        {
          id: "1",
          title: "E-Commerce Platform",
          description:
            "Full-stack e-commerce application with React, Node.js, and MongoDB. Features include user authentication, product catalog, shopping cart, and payment integration.",
          technologies: ["React", "Node.js", "MongoDB", "Express", "Stripe"],
          githubUrl: "https://github.com/student/ecommerce-platform",
          liveUrl: "https://ecommerce-demo.vercel.app",
          category: "web",
          featured: true,
        },
        {
          id: "2",
          title: "Task Management Mobile App",
          description:
            "Cross-platform mobile application built with React Native for task and project management with real-time collaboration features.",
          technologies: ["React Native", "Firebase", "Redux", "TypeScript"],
          githubUrl: "https://github.com/student/task-manager",
          category: "mobile",
        },
        {
          id: "3",
          title: "AI-Powered Chatbot",
          description:
            "Intelligent chatbot using natural language processing to provide customer support automation with sentiment analysis.",
          technologies: ["Python", "TensorFlow", "Flask", "OpenAI API", "Docker"],
          githubUrl: "https://github.com/student/ai-chatbot",
          liveUrl: "https://chatbot-demo.herokuapp.com",
          category: "ai",
          featured: true,
        },
      ]
      setProjects(sampleProjects)
      localStorage.setItem(`student_${studentId}_projects`, JSON.stringify(sampleProjects))
    } else {
      setProjects(studentProjects)
    }
  }, [params.studentId])

  const saveProject = (project: Project) => {
    const studentId = params.studentId as string
    let updatedProjects: Project[]

    if (editingProject) {
      updatedProjects = projects.map((p) => (p.id === project.id ? project : p))
    } else {
      const newProjectWithId = { ...project, id: Date.now().toString() }
      updatedProjects = [...projects, newProjectWithId]
    }

    setProjects(updatedProjects)
    localStorage.setItem(`student_${studentId}_projects`, JSON.stringify(updatedProjects))
    setEditingProject(null)
    setNewProject({ title: "", description: "", technologies: [], category: "web" })

    toast({
      title: editingProject ? "Project Updated" : "Project Added",
      description: `${project.title} has been ${editingProject ? "updated" : "added"} successfully.`,
    })
  }

  const deleteProject = (projectId: string) => {
    const studentId = params.studentId as string
    const updatedProjects = projects.filter((p) => p.id !== projectId)
    setProjects(updatedProjects)
    localStorage.setItem(`student_${studentId}_projects`, JSON.stringify(updatedProjects))

    toast({
      title: "Project Deleted",
      description: "Project has been removed from your portfolio.",
    })
  }

  const savePortfolioSettings = (settings: PortfolioSettings) => {
    const studentId = params.studentId as string
    setPortfolioSettings(settings)
    localStorage.setItem(`student_${studentId}_portfolio_settings`, JSON.stringify(settings))

    toast({
      title: "Settings Saved",
      description: "Your portfolio settings have been updated.",
    })
  }

  const generatePDF = () => {
    // Mock PDF generation
    const portfolioData = {
      student: studentData,
      achievements: achievements.filter((a) => a.status === "approved"),
      projects: projects,
      settings: portfolioSettings,
    }

    const content = `
PORTFOLIO - ${studentData?.name || "Student"}
${"=".repeat(50)}

PERSONAL INFORMATION
Name: ${studentData?.name}
Email: ${studentData?.email}
Department: ${studentData?.department}
Year: ${studentData?.year}
Roll Number: ${studentData?.rollNumber}

ACHIEVEMENTS (${achievements.filter((a) => a.status === "approved").length})
${achievements
  .filter((a) => a.status === "approved")
  .map(
    (a) => `
• ${a.title} (${a.points} points)
  Type: ${a.type}
  Date: ${new Date(a.date).toLocaleDateString()}
  Description: ${a.description}
`,
  )
  .join("")}

PROJECTS (${projects.length})
${projects
  .map(
    (p) => `
• ${p.title}
  Category: ${p.category}
  Technologies: ${p.technologies.join(", ")}
  Description: ${p.description}
  ${p.githubUrl ? `GitHub: ${p.githubUrl}` : ""}
  ${p.liveUrl ? `Live Demo: ${p.liveUrl}` : ""}
`,
  )
  .join("")}

Generated on: ${new Date().toLocaleString()}
    `

    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${studentData?.name?.replace(/\s+/g, "_")}_Portfolio.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Portfolio Downloaded",
      description: "Your portfolio has been exported successfully.",
    })
  }

  const sharePortfolio = () => {
    const portfolioUrl = `${window.location.origin}/portfolio/${params.studentId}`
    navigator.clipboard.writeText(portfolioUrl)

    toast({
      title: "Link Copied",
      description: "Portfolio link has been copied to clipboard.",
    })
  }

  if (!studentData) {
    return (
      <div className="min-h-screen portfolio-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="portfolio-text">Loading portfolio...</p>
        </div>
      </div>
    )
  }

  const approvedAchievements = achievements.filter((a) => a.status === "approved")
  const totalPoints = approvedAchievements.reduce((sum, achievement) => sum + achievement.points, 0)
  const featuredProjects = projects.filter((p) => p.featured)

  return (
    <div className="min-h-screen portfolio-bg">
      {/* Header */}
      <header className="portfolio-surface border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="portfolio-text hover:bg-gray-800">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={sharePortfolio}
                className="border-gray-700 portfolio-text hover:bg-gray-800 bg-transparent"
              >
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                variant="outline"
                onClick={generatePDF}
                className="border-gray-700 portfolio-text hover:bg-gray-800 bg-transparent"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="border-gray-700 portfolio-text hover:bg-gray-800 bg-transparent"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              {isOwner && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-gray-700 portfolio-text hover:bg-gray-800 bg-transparent"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md bg-gray-900 border-gray-700">
                    <DialogHeader>
                      <DialogTitle className="portfolio-text">Portfolio Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium portfolio-text block mb-2">Theme</label>
                        <Select
                          value={portfolioSettings.theme}
                          onValueChange={(value: "dark" | "light" | "blue" | "green") =>
                            setPortfolioSettings({ ...portfolioSettings, theme: value })
                          }
                        >
                          <SelectTrigger className="bg-gray-800 border-gray-700 portfolio-text">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700">
                            <SelectItem value="dark" className="portfolio-text">
                              Dark
                            </SelectItem>
                            <SelectItem value="light" className="portfolio-text">
                              Light
                            </SelectItem>
                            <SelectItem value="blue" className="portfolio-text">
                              Blue
                            </SelectItem>
                            <SelectItem value="green" className="portfolio-text">
                              Green
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium portfolio-text block mb-2">Custom Bio</label>
                        <Textarea
                          value={portfolioSettings.customBio || ""}
                          onChange={(e) => setPortfolioSettings({ ...portfolioSettings, customBio: e.target.value })}
                          placeholder="Write a custom bio for your portfolio..."
                          className="bg-gray-800 border-gray-700 portfolio-text"
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium portfolio-text block">Sections to Show</label>
                        <div className="space-y-2">
                          {[
                            { key: "showContact", label: "Contact Information" },
                            { key: "showProjects", label: "Projects" },
                            { key: "showAchievements", label: "Achievements" },
                            { key: "showExperience", label: "Experience" },
                          ].map((section) => (
                            <label key={section.key} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={portfolioSettings[section.key as keyof PortfolioSettings] as boolean}
                                onChange={(e) =>
                                  setPortfolioSettings({
                                    ...portfolioSettings,
                                    [section.key]: e.target.checked,
                                  })
                                }
                                className="rounded"
                              />
                              <span className="text-sm portfolio-text">{section.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <Button
                        onClick={() => savePortfolioSettings(portfolioSettings)}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        Save Settings
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-8">
              {/* Profile Card */}
              <div className="text-center">
                <Avatar className="w-32 h-32 mx-auto mb-4 border-4 border-gray-700">
                  <AvatarImage src="/placeholder.svg?height=128&width=128" />
                  <AvatarFallback className="text-2xl bg-gray-800 portfolio-text">
                    {studentData.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <h1 className="text-2xl font-bold portfolio-text mb-2">{studentData.name}</h1>
                <p className="portfolio-text-muted text-lg mb-4">{studentData.department} Student</p>
                <div className="flex justify-center gap-3 mb-6">
                  <Button size="sm" variant="ghost" className="w-10 h-10 p-0 hover:bg-gray-800">
                    <Github className="w-5 h-5 portfolio-text" />
                  </Button>
                  <Button size="sm" variant="ghost" className="w-10 h-10 p-0 hover:bg-gray-800">
                    <Linkedin className="w-5 h-5 portfolio-text" />
                  </Button>
                  <Button size="sm" variant="ghost" className="w-10 h-10 p-0 hover:bg-gray-800">
                    <Globe className="w-5 h-5 portfolio-text" />
                  </Button>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {[
                  { id: "about", label: "About", icon: Users, show: true },
                  {
                    id: "experience",
                    label: "Experience",
                    icon: GraduationCap,
                    show: portfolioSettings.showExperience,
                  },
                  { id: "projects", label: "Projects", icon: FileText, show: portfolioSettings.showProjects },
                  { id: "achievements", label: "Achievements", icon: Trophy, show: portfolioSettings.showAchievements },
                ]
                  .filter((item) => item.show)
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeSection === item.id
                          ? "bg-gray-800 portfolio-text"
                          : "portfolio-text-muted hover:bg-gray-800 hover:portfolio-text"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* About Section */}
            {activeSection === "about" && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold portfolio-text mb-6">
                    {portfolioSettings.customBio ||
                      `I'm a passionate ${studentData.department.toLowerCase()} student crafting innovative solutions through code and creativity.`}
                  </h2>
                  <p className="text-lg portfolio-text-muted leading-relaxed mb-8">
                    Currently pursuing my {studentData.year} year in {studentData.department} at{" "}
                    {studentData.college || "University"}. My favorite work lies at the intersection of technology and
                    problem-solving, creating experiences that not only function flawlessly but are meticulously built
                    for performance and usability.
                  </p>
                  <p className="text-lg portfolio-text-muted leading-relaxed">
                    I specialize in full-stack development, with expertise in modern web technologies, mobile app
                    development, and emerging technologies like AI and machine learning. I contribute to open-source
                    projects and continuously learn new technologies to stay at the forefront of innovation.
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold portfolio-accent mb-2">{projects.length}</div>
                    <div className="portfolio-text-muted">Projects</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold portfolio-accent mb-2">{approvedAchievements.length}</div>
                    <div className="portfolio-text-muted">Achievements</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold portfolio-accent mb-2">{totalPoints}</div>
                    <div className="portfolio-text-muted">Points</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold portfolio-accent mb-2">{studentData.year}</div>
                    <div className="portfolio-text-muted">Year</div>
                  </div>
                </div>

                {/* Featured Projects Preview */}
                {featuredProjects.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold portfolio-text mb-4">Featured Projects</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {featuredProjects.slice(0, 2).map((project) => (
                        <Card
                          key={project.id}
                          className="portfolio-surface border-gray-700 hover:border-gray-600 transition-colors"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold portfolio-text">{project.title}</h4>
                              <Star className="w-4 h-4 text-yellow-500" />
                            </div>
                            <p className="portfolio-text-muted text-sm mb-3 line-clamp-2">{project.description}</p>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {project.technologies.slice(0, 3).map((tech) => (
                                <Badge key={tech} className="bg-gray-800 portfolio-text text-xs">
                                  {tech}
                                </Badge>
                              ))}
                              {project.technologies.length > 3 && (
                                <Badge className="bg-gray-800 portfolio-text text-xs">
                                  +{project.technologies.length - 3}
                                </Badge>
                              )}
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setActiveSection("projects")}
                              className="border-gray-600 portfolio-text hover:bg-gray-800 bg-transparent"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contact Info */}
                {portfolioSettings.showContact && (
                  <div className="portfolio-surface p-6 rounded-lg">
                    <h3 className="text-xl font-semibold portfolio-text mb-4">Contact Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 portfolio-text-muted" />
                        <span className="portfolio-text">{studentData.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 portfolio-text-muted" />
                        <span className="portfolio-text">{studentData.phone || "+91 98765 43210"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 portfolio-text-muted" />
                        <span className="portfolio-text">{studentData.location || "India"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <GraduationCap className="w-5 h-5 portfolio-text-muted" />
                        <span className="portfolio-text">Roll No: {studentData.rollNumber}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Experience Section */}
            {activeSection === "experience" && portfolioSettings.showExperience && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-bold portfolio-text mb-2">Experience</h2>
                  <p className="portfolio-text-muted mb-8">My academic and professional journey</p>
                </div>

                <div className="space-y-6">
                  {/* Current Education */}
                  <div className="portfolio-surface p-6 rounded-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold portfolio-text">{studentData.department} Student</h3>
                        <p className="portfolio-accent">{studentData.college || "University"}</p>
                      </div>
                      <Badge variant="outline" className="border-gray-600 portfolio-text-muted">
                        {new Date().getFullYear() - Number.parseInt(studentData.year) + 1} - Present
                      </Badge>
                    </div>
                    <p className="portfolio-text-muted">
                      Currently in {studentData.year} year, focusing on software development, algorithms, and emerging
                      technologies. Active participant in coding competitions and technical events.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Badge className="bg-gray-800 portfolio-text">Data Structures</Badge>
                      <Badge className="bg-gray-800 portfolio-text">Algorithms</Badge>
                      <Badge className="bg-gray-800 portfolio-text">Web Development</Badge>
                      <Badge className="bg-gray-800 portfolio-text">Database Systems</Badge>
                    </div>
                  </div>

                  {/* Sample Internship */}
                  <div className="portfolio-surface p-6 rounded-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold portfolio-text">Software Development Intern</h3>
                        <p className="portfolio-accent">Tech Solutions Inc.</p>
                      </div>
                      <Badge variant="outline" className="border-gray-600 portfolio-text-muted">
                        Summer 2024
                      </Badge>
                    </div>
                    <p className="portfolio-text-muted">
                      Developed and maintained web applications using React and Node.js. Collaborated with senior
                      developers on feature implementation and bug fixes. Gained hands-on experience with agile
                      development methodologies.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Badge className="bg-gray-800 portfolio-text">React</Badge>
                      <Badge className="bg-gray-800 portfolio-text">Node.js</Badge>
                      <Badge className="bg-gray-800 portfolio-text">MongoDB</Badge>
                      <Badge className="bg-gray-800 portfolio-text">Git</Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Projects Section */}
            {activeSection === "projects" && portfolioSettings.showProjects && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold portfolio-text mb-2">Projects</h2>
                    <p className="portfolio-text-muted mb-8">A showcase of my technical work and creativity</p>
                  </div>
                  {isOwner && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="bg-blue-600 hover:bg-blue-700">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Project
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl bg-gray-900 border-gray-700">
                        <DialogHeader>
                          <DialogTitle className="portfolio-text">
                            {editingProject ? "Edit Project" : "Add New Project"}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium portfolio-text block mb-2">Project Title</label>
                            <Input
                              value={editingProject?.title || newProject.title}
                              onChange={(e) =>
                                editingProject
                                  ? setEditingProject({ ...editingProject, title: e.target.value })
                                  : setNewProject({ ...newProject, title: e.target.value })
                              }
                              className="bg-gray-800 border-gray-700 portfolio-text"
                              placeholder="Enter project title"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium portfolio-text block mb-2">Description</label>
                            <Textarea
                              value={editingProject?.description || newProject.description}
                              onChange={(e) =>
                                editingProject
                                  ? setEditingProject({ ...editingProject, description: e.target.value })
                                  : setNewProject({ ...newProject, description: e.target.value })
                              }
                              className="bg-gray-800 border-gray-700 portfolio-text"
                              placeholder="Describe your project"
                              rows={3}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium portfolio-text block mb-2">
                              Technologies (comma-separated)
                            </label>
                            <Input
                              value={editingProject?.technologies.join(", ") || newProject.technologies?.join(", ")}
                              onChange={(e) => {
                                const techs = e.target.value
                                  .split(",")
                                  .map((t) => t.trim())
                                  .filter(Boolean)
                                editingProject
                                  ? setEditingProject({ ...editingProject, technologies: techs })
                                  : setNewProject({ ...newProject, technologies: techs })
                              }}
                              className="bg-gray-800 border-gray-700 portfolio-text"
                              placeholder="React, Node.js, MongoDB"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium portfolio-text block mb-2">Category</label>
                              <Select
                                value={editingProject?.category || newProject.category}
                                onValueChange={(value: "web" | "mobile" | "ai" | "data" | "other") =>
                                  editingProject
                                    ? setEditingProject({ ...editingProject, category: value })
                                    : setNewProject({ ...newProject, category: value })
                                }
                              >
                                <SelectTrigger className="bg-gray-800 border-gray-700 portfolio-text">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-gray-800 border-gray-700">
                                  <SelectItem value="web" className="portfolio-text">
                                    Web
                                  </SelectItem>
                                  <SelectItem value="mobile" className="portfolio-text">
                                    Mobile
                                  </SelectItem>
                                  <SelectItem value="ai" className="portfolio-text">
                                    AI/ML
                                  </SelectItem>
                                  <SelectItem value="data" className="portfolio-text">
                                    Data Science
                                  </SelectItem>
                                  <SelectItem value="other" className="portfolio-text">
                                    Other
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-end">
                              <label className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={editingProject?.featured || newProject.featured || false}
                                  onChange={(e) =>
                                    editingProject
                                      ? setEditingProject({ ...editingProject, featured: e.target.checked })
                                      : setNewProject({ ...newProject, featured: e.target.checked })
                                  }
                                  className="rounded"
                                />
                                <span className="text-sm portfolio-text">Featured Project</span>
                              </label>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium portfolio-text block mb-2">
                                GitHub URL (optional)
                              </label>
                              <Input
                                value={editingProject?.githubUrl || newProject.githubUrl || ""}
                                onChange={(e) =>
                                  editingProject
                                    ? setEditingProject({ ...editingProject, githubUrl: e.target.value })
                                    : setNewProject({ ...newProject, githubUrl: e.target.value })
                                }
                                className="bg-gray-800 border-gray-700 portfolio-text"
                                placeholder="https://github.com/..."
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium portfolio-text block mb-2">
                                Live URL (optional)
                              </label>
                              <Input
                                value={editingProject?.liveUrl || newProject.liveUrl || ""}
                                onChange={(e) =>
                                  editingProject
                                    ? setEditingProject({ ...editingProject, liveUrl: e.target.value })
                                    : setNewProject({ ...newProject, liveUrl: e.target.value })
                                }
                                className="bg-gray-800 border-gray-700 portfolio-text"
                                placeholder="https://..."
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 pt-4">
                            <Button
                              onClick={() => {
                                const projectToSave =
                                  editingProject ||
                                  ({
                                    ...newProject,
                                    id: Date.now().toString(),
                                  } as Project)
                                saveProject(projectToSave)
                              }}
                              className="bg-blue-600 hover:bg-blue-700"
                              disabled={
                                !(
                                  (editingProject?.title || newProject.title) &&
                                  (editingProject?.description || newProject.description)
                                )
                              }
                            >
                              {editingProject ? "Update Project" : "Add Project"}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setEditingProject(null)
                                setNewProject({ title: "", description: "", technologies: [], category: "web" })
                              }}
                              className="border-gray-700 portfolio-text hover:bg-gray-800 bg-transparent"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((project) => (
                    <Card
                      key={project.id}
                      className="portfolio-surface border-gray-700 hover:border-gray-600 transition-colors"
                    >
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-xl font-semibold portfolio-text">{project.title}</h3>
                                {project.featured && <Star className="w-4 h-4 text-yellow-500" />}
                              </div>
                              <Badge variant="outline" className="border-gray-600 portfolio-text-muted mb-3">
                                {project.category}
                              </Badge>
                            </div>
                            {isOwner && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingProject(project)}
                                  className="w-8 h-8 p-0 hover:bg-gray-800"
                                >
                                  <Edit className="w-4 h-4 portfolio-text" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => deleteProject(project.id)}
                                  className="w-8 h-8 p-0 hover:bg-gray-800 text-red-400 hover:text-red-300"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>

                          <p className="portfolio-text-muted text-sm leading-relaxed">{project.description}</p>

                          <div className="flex flex-wrap gap-2">
                            {project.technologies.map((tech) => (
                              <Badge key={tech} className="bg-gray-800 portfolio-text text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex gap-3 pt-2">
                            {project.githubUrl && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-600 portfolio-text hover:bg-gray-800 bg-transparent"
                                onClick={() => window.open(project.githubUrl, "_blank")}
                              >
                                <Github className="w-4 h-4 mr-2" />
                                Code
                              </Button>
                            )}
                            {project.liveUrl && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-600 portfolio-text hover:bg-gray-800 bg-transparent"
                                onClick={() => window.open(project.liveUrl, "_blank")}
                              >
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Live Demo
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements Section */}
            {activeSection === "achievements" && portfolioSettings.showAchievements && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-bold portfolio-text mb-2">Achievements</h2>
                  <p className="portfolio-text-muted mb-8">
                    Recognition and accomplishments throughout my academic journey
                  </p>
                </div>

                {approvedAchievements.length === 0 ? (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 portfolio-text-muted mx-auto mb-4" />
                    <h3 className="text-xl font-semibold portfolio-text mb-2">No Achievements Yet</h3>
                    <p className="portfolio-text-muted">Achievements will appear here once approved by mentors</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {approvedAchievements.map((achievement) => (
                      <Card key={achievement.id} className="portfolio-surface border-gray-700">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                achievement.type === "seminar"
                                  ? "bg-blue-900"
                                  : achievement.type === "certification"
                                    ? "bg-green-900"
                                    : achievement.type === "club"
                                      ? "bg-purple-900"
                                      : achievement.type === "internship"
                                        ? "bg-orange-900"
                                        : achievement.type === "project"
                                          ? "bg-red-900"
                                          : "bg-yellow-900"
                              }`}
                            >
                              {achievement.type === "seminar" && <FileText className="w-6 h-6 text-blue-400" />}
                              {achievement.type === "certification" && <Award className="w-6 h-6 text-green-400" />}
                              {achievement.type === "club" && <Users className="w-6 h-6 text-purple-400" />}
                              {achievement.type === "internship" && (
                                <GraduationCap className="w-6 h-6 text-orange-400" />
                              )}
                              {achievement.type === "project" && <FileText className="w-6 h-6 text-red-400" />}
                              {achievement.type === "competition" && <Trophy className="w-6 h-6 text-yellow-400" />}
                            </div>

                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <h3 className="text-lg font-semibold portfolio-text">{achievement.title}</h3>
                                <div className="flex items-center gap-2">
                                  <Star className="w-4 h-4 text-yellow-500" />
                                  <span className="text-sm portfolio-text">{achievement.points} pts</span>
                                </div>
                              </div>

                              <p className="portfolio-text-muted text-sm mb-3">{achievement.description}</p>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <Badge variant="outline" className="border-gray-600 portfolio-text-muted">
                                    {achievement.type}
                                  </Badge>
                                  <div className="flex items-center gap-1 text-sm portfolio-text-muted">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(achievement.date).toLocaleDateString()}
                                  </div>
                                </div>
                                <Badge className="bg-green-900 text-green-400 border-green-700">Approved</Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Download, Eye, Palette, Layout, ArrowLeft, Wand2, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"

interface PortfolioTemplate {
  id: string
  name: string
  description: string
  theme: "dark" | "light" | "blue" | "green" | "purple"
  layout: "modern" | "classic" | "minimal" | "creative"
  features: string[]
}

const PORTFOLIO_TEMPLATES: PortfolioTemplate[] = [
  {
    id: "modern-dark",
    name: "Modern Dark",
    description: "Sleek dark theme with modern typography and smooth animations",
    theme: "dark",
    layout: "modern",
    features: ["Dark Theme", "Responsive Design", "Smooth Animations", "Project Showcase"],
  },
  {
    id: "minimal-light",
    name: "Minimal Light",
    description: "Clean and minimal design focusing on content and readability",
    theme: "light",
    layout: "minimal",
    features: ["Light Theme", "Clean Layout", "Typography Focus", "Fast Loading"],
  },
  {
    id: "creative-blue",
    name: "Creative Blue",
    description: "Creative layout with blue accents and interactive elements",
    theme: "blue",
    layout: "creative",
    features: ["Blue Accents", "Interactive Elements", "Creative Layout", "Visual Effects"],
  },
  {
    id: "professional-green",
    name: "Professional Green",
    description: "Professional design with green theme for tech professionals",
    theme: "green",
    layout: "classic",
    features: ["Professional Look", "Green Theme", "Classic Layout", "Business Ready"],
  },
]

export default function PortfolioGenerator() {
  const router = useRouter()
  const [userData, setUserData] = useState<any>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<PortfolioTemplate>(PORTFOLIO_TEMPLATES[0])
  const [customization, setCustomization] = useState({
    title: "",
    bio: "",
    skills: [] as string[],
    socialLinks: {
      github: "",
      linkedin: "",
      website: "",
      twitter: "",
    },
    showSections: {
      about: true,
      projects: true,
      achievements: true,
      experience: true,
      contact: true,
    },
  })
  const [generationStep, setGenerationStep] = useState<"template" | "customize" | "preview" | "export">("template")
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const data = localStorage.getItem("userData")

    if (role !== "student" || !data) {
      router.push("/login")
      return
    }

    const user = JSON.parse(data)
    setUserData(user)

    // Pre-fill customization with user data
    setCustomization((prev) => ({
      ...prev,
      title: `${user.name} - ${user.department} Student`,
      bio: `I'm a passionate ${user.department.toLowerCase()} student currently in my ${user.year} year, focused on creating innovative solutions through technology.`,
    }))
  }, [router])

  const generatePortfolio = async () => {
    setIsGenerating(true)

    try {
      // Simulate portfolio generation process
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Save portfolio configuration
      const portfolioConfig = {
        template: selectedTemplate,
        customization,
        generatedAt: new Date().toISOString(),
        version: "1.0",
      }

      localStorage.setItem(`student_${userData.email}_portfolio_config`, JSON.stringify(portfolioConfig))

      // Update portfolio settings
      const portfolioSettings = {
        theme: selectedTemplate.theme,
        showContact: customization.showSections.contact,
        showProjects: customization.showSections.projects,
        showAchievements: customization.showSections.achievements,
        showExperience: customization.showSections.experience,
        customBio: customization.bio,
        socialLinks: customization.socialLinks,
      }

      localStorage.setItem(`student_${userData.email}_portfolio_settings`, JSON.stringify(portfolioSettings))

      toast({
        title: "Portfolio Generated!",
        description: "Your portfolio has been created successfully.",
      })

      setGenerationStep("preview")
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "There was an error generating your portfolio. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const exportPortfolio = (format: "html" | "pdf" | "json") => {
    const portfolioData = {
      user: userData,
      template: selectedTemplate,
      customization,
      achievements: JSON.parse(
        localStorage.getItem(`student_${userData.email}_academic_stats`) || '{"achievements": []}',
      ).achievements,
      projects: JSON.parse(localStorage.getItem(`student_${userData.email}_projects`) || "[]"),
    }

    let content: string
    let filename: string
    let mimeType: string

    switch (format) {
      case "html":
        content = generateHTMLPortfolio(portfolioData)
        filename = `${userData.name.replace(/\s+/g, "_")}_Portfolio.html`
        mimeType = "text/html"
        break
      case "pdf":
        content = generateTextPortfolio(portfolioData)
        filename = `${userData.name.replace(/\s+/g, "_")}_Portfolio.txt`
        mimeType = "text/plain"
        break
      case "json":
        content = JSON.stringify(portfolioData, null, 2)
        filename = `${userData.name.replace(/\s+/g, "_")}_Portfolio.json`
        mimeType = "application/json"
        break
      default:
        return
    }

    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Portfolio Exported",
      description: `Your portfolio has been exported as ${format.toUpperCase()}.`,
    })
  }

  const generateHTMLPortfolio = (data: any) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.customization.title}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: ${data.template.theme === "dark" ? "#1a1a1a" : "#ffffff"}; color: ${data.template.theme === "dark" ? "#ffffff" : "#000000"}; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 40px; }
        .section { margin-bottom: 40px; }
        .project { border: 1px solid #ccc; padding: 20px; margin-bottom: 20px; border-radius: 8px; }
        .achievement { border-left: 4px solid #4CAF50; padding: 15px; margin-bottom: 15px; background: ${data.template.theme === "dark" ? "#2a2a2a" : "#f9f9f9"}; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.user.name}</h1>
            <p>${data.customization.bio}</p>
        </div>
        
        <div class="section">
            <h2>Projects</h2>
            ${data.projects
              .map(
                (project: any) => `
                <div class="project">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    <p><strong>Technologies:</strong> ${project.technologies.join(", ")}</p>
                </div>
            `,
              )
              .join("")}
        </div>
        
        <div class="section">
            <h2>Achievements</h2>
            ${data.achievements
              .filter((a: any) => a.status === "approved")
              .map(
                (achievement: any) => `
                <div class="achievement">
                    <h3>${achievement.title}</h3>
                    <p>${achievement.description}</p>
                    <p><strong>Points:</strong> ${achievement.points}</p>
                </div>
            `,
              )
              .join("")}
        </div>
    </div>
</body>
</html>
    `
  }

  const generateTextPortfolio = (data: any) => {
    return `
${data.customization.title}
${"=".repeat(data.customization.title.length)}

${data.customization.bio}

CONTACT INFORMATION
Email: ${data.user.email}
Department: ${data.user.department}
Year: ${data.user.year}
Roll Number: ${data.user.rollNumber}

PROJECTS
${data.projects
  .map(
    (project: any) => `
• ${project.title}
  ${project.description}
  Technologies: ${project.technologies.join(", ")}
  ${project.githubUrl ? `GitHub: ${project.githubUrl}` : ""}
  ${project.liveUrl ? `Live: ${project.liveUrl}` : ""}
`,
  )
  .join("")}

ACHIEVEMENTS
${data.achievements
  .filter((a: any) => a.status === "approved")
  .map(
    (achievement: any) => `
• ${achievement.title} (${achievement.points} points)
  ${achievement.description}
  Date: ${new Date(achievement.date).toLocaleDateString()}
`,
  )
  .join("")}

Generated on: ${new Date().toLocaleString()}
    `
  }

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Portfolio Generator</h1>
                <p className="text-sm text-gray-600">Create your professional portfolio</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="capitalize">
                Step: {generationStep}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[
              { id: "template", label: "Template", icon: Layout },
              { id: "customize", label: "Customize", icon: Palette },
              { id: "preview", label: "Preview", icon: Eye },
              { id: "export", label: "Export", icon: Download },
            ].map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    generationStep === step.id
                      ? "bg-blue-600 border-blue-600 text-white"
                      : index < ["template", "customize", "preview", "export"].indexOf(generationStep)
                        ? "bg-green-600 border-green-600 text-white"
                        : "border-gray-300 text-gray-500"
                  }`}
                >
                  <step.icon className="w-5 h-5" />
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    generationStep === step.id ? "text-blue-600" : "text-gray-500"
                  }`}
                >
                  {step.label}
                </span>
                {index < 3 && <div className="w-8 h-0.5 bg-gray-300 mx-4" />}
              </div>
            ))}
          </div>
        </div>

        {/* Template Selection */}
        {generationStep === "template" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Template</h2>
              <p className="text-gray-600">Select a template that matches your style and profession</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {PORTFOLIO_TEMPLATES.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedTemplate.id === template.id ? "ring-2 ring-blue-500" : ""
                  }`}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div
                        className={`w-full h-32 rounded-lg ${
                          template.theme === "dark"
                            ? "bg-gray-900"
                            : template.theme === "light"
                              ? "bg-gray-100"
                              : template.theme === "blue"
                                ? "bg-blue-100"
                                : template.theme === "green"
                                  ? "bg-green-100"
                                  : "bg-purple-100"
                        } flex items-center justify-center`}
                      >
                        <Layout
                          className={`w-8 h-8 ${
                            template.theme === "dark"
                              ? "text-white"
                              : template.theme === "blue"
                                ? "text-blue-600"
                                : template.theme === "green"
                                  ? "text-green-600"
                                  : "text-gray-600"
                          }`}
                        />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
                        <p className="text-sm text-gray-600 mb-3">{template.description}</p>

                        <div className="flex flex-wrap gap-1">
                          {template.features.map((feature) => (
                            <Badge key={feature} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-center">
              <Button onClick={() => setGenerationStep("customize")} className="px-8">
                Continue to Customization
                <Wand2 className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Customization */}
        {generationStep === "customize" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Customize Your Portfolio</h2>
              <p className="text-gray-600">Personalize your portfolio with your information and preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">Portfolio Title</label>
                      <Input
                        value={customization.title}
                        onChange={(e) => setCustomization({ ...customization, title: e.target.value })}
                        placeholder="Your Name - Your Title"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">Bio</label>
                      <Textarea
                        value={customization.bio}
                        onChange={(e) => setCustomization({ ...customization, bio: e.target.value })}
                        placeholder="Write a brief bio about yourself..."
                        rows={4}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-2">Skills (comma-separated)</label>
                      <Input
                        value={customization.skills.join(", ")}
                        onChange={(e) =>
                          setCustomization({
                            ...customization,
                            skills: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="React, Node.js, Python, Machine Learning"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Social Links</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(customization.socialLinks).map(([platform, url]) => (
                      <div key={platform}>
                        <label className="text-sm font-medium text-gray-700 block mb-2 capitalize">
                          {platform} URL
                        </label>
                        <Input
                          value={url}
                          onChange={(e) =>
                            setCustomization({
                              ...customization,
                              socialLinks: { ...customization.socialLinks, [platform]: e.target.value },
                            })
                          }
                          placeholder={`https://${platform}.com/yourprofile`}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Sections to Include</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(customization.showSections).map(([section, show]) => (
                        <label key={section} className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={show}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                showSections: { ...customization.showSections, [section]: e.target.checked },
                              })
                            }
                            className="rounded"
                          />
                          <span className="text-sm font-medium text-gray-700 capitalize">{section} Section</span>
                        </label>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Selected Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-16 h-16 rounded-lg ${
                          selectedTemplate.theme === "dark"
                            ? "bg-gray-900"
                            : selectedTemplate.theme === "light"
                              ? "bg-gray-100"
                              : selectedTemplate.theme === "blue"
                                ? "bg-blue-100"
                                : selectedTemplate.theme === "green"
                                  ? "bg-green-100"
                                  : "bg-purple-100"
                        } flex items-center justify-center`}
                      >
                        <Layout
                          className={`w-6 h-6 ${
                            selectedTemplate.theme === "dark"
                              ? "text-white"
                              : selectedTemplate.theme === "blue"
                                ? "text-blue-600"
                                : selectedTemplate.theme === "green"
                                  ? "text-green-600"
                                  : "text-gray-600"
                          }`}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedTemplate.name}</h3>
                        <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setGenerationStep("template")} className="mt-4">
                      Change Template
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={() => setGenerationStep("template")}>
                Back to Templates
              </Button>
              <Button onClick={generatePortfolio} disabled={isGenerating} className="px-8">
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Portfolio
                    <Sparkles className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Preview */}
        {generationStep === "preview" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Portfolio Preview</h2>
              <p className="text-gray-600">Review your generated portfolio before exporting</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Card className="h-96 overflow-hidden">
                  <CardContent className="p-0">
                    <div
                      className={`h-full p-6 ${
                        selectedTemplate.theme === "dark"
                          ? "bg-gray-900 text-white"
                          : selectedTemplate.theme === "blue"
                            ? "bg-blue-50 text-blue-900"
                            : selectedTemplate.theme === "green"
                              ? "bg-green-50 text-green-900"
                              : "bg-white text-gray-900"
                      }`}
                    >
                      <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold mb-2">{customization.title}</h1>
                        <p className="text-sm opacity-80">{customization.bio}</p>
                      </div>

                      <div className="space-y-4">
                        {customization.showSections.projects && (
                          <div>
                            <h3 className="font-semibold mb-2">Projects</h3>
                            <div className="text-sm opacity-75">Sample project content will appear here...</div>
                          </div>
                        )}

                        {customization.showSections.achievements && (
                          <div>
                            <h3 className="font-semibold mb-2">Achievements</h3>
                            <div className="text-sm opacity-75">
                              Your approved achievements will be displayed here...
                            </div>
                          </div>
                        )}

                        {customization.skills.length > 0 && (
                          <div>
                            <h3 className="font-semibold mb-2">Skills</h3>
                            <div className="flex flex-wrap gap-1">
                              {customization.skills.slice(0, 6).map((skill) => (
                                <Badge key={skill} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Portfolio Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Template:</span>
                      <span className="font-medium">{selectedTemplate.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Theme:</span>
                      <span className="font-medium capitalize">{selectedTemplate.theme}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Layout:</span>
                      <span className="font-medium capitalize">{selectedTemplate.layout}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Sections:</span>
                      <span className="font-medium">
                        {Object.values(customization.showSections).filter(Boolean).length}/5
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={() => router.push(`/portfolio/${userData.email}`)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Live Portfolio
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={() => setGenerationStep("customize")}
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      Edit Customization
                    </Button>
                    <Button className="w-full" onClick={() => setGenerationStep("export")}>
                      <Download className="w-4 h-4 mr-2" />
                      Export Portfolio
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Export */}
        {generationStep === "export" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Export Your Portfolio</h2>
              <p className="text-gray-600">Download your portfolio in different formats</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => exportPortfolio("html")}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Download className="w-8 h-8 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">HTML Export</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Complete HTML file with embedded styles, ready to host anywhere
                  </p>
                  <Button className="w-full">Download HTML</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => exportPortfolio("pdf")}>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Download className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Text Export</h3>
                  <p className="text-sm text-gray-600 mb-4">Plain text format for easy sharing and printing</p>
                  <Button className="w-full">Download Text</Button>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => exportPortfolio("json")}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Download className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">JSON Export</h3>
                  <p className="text-sm text-gray-600 mb-4">Structured data format for developers and integrations</p>
                  <Button className="w-full">Download JSON</Button>
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={() => setGenerationStep("preview")}>
                Back to Preview
              </Button>
              <Button onClick={() => router.push(`/portfolio/${userData.email}`)}>
                View Live Portfolio
                <Eye className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

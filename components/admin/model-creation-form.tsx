"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2, AlertCircle } from "lucide-react"
import { createModel } from "@/app/admin/actions"
import { useRouter } from "next/navigation"

interface ModelCreationFormData {
  name: string
  displayName: string
  organization: string
  logoUrl: string
  description: string
  websiteUrl: string
  category: string
}

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'language-model', label: 'Language Model' },
  { value: 'code-generation', label: 'Code Generation' },
  { value: 'image-generation', label: 'Image Generation' },
  { value: 'web-builder', label: 'Web Builder' },
  { value: 'design-tool', label: 'Design Tool' },
] as const

export function ModelCreationForm() {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<ModelCreationFormData>({
    name: "",
    displayName: "",
    organization: "",
    logoUrl: "",
    description: "",
    websiteUrl: "",
    category: "general",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    setError(null)

    try {
      // Trim whitespace from string fields
      const trimmedData = {
        name: formData.name.trim(),
        displayName: formData.displayName.trim(),
        organization: formData.organization.trim(),
        logoUrl: formData.logoUrl.trim(),
        description: formData.description.trim(),
        websiteUrl: formData.websiteUrl.trim(),
        category: formData.category,
      }

      console.log('Submitting model data:', trimmedData)
      const result = await createModel(trimmedData)
      console.log('Create model result:', result)

      if (result.success) {
        // Reset form
        setFormData({
          name: "",
          displayName: "",
          organization: "",
          logoUrl: "",
          description: "",
          websiteUrl: "",
          category: "general",
        })
        router.refresh()
      } else {
        setError(result.error || "Failed to create model")
      }
    } catch (error) {
      console.error("Error creating model:", error)
      setError("An unexpected error occurred")
    } finally {
      setIsCreating(false)
    }
  }

  const updateFormData = (field: keyof ModelCreationFormData) => 
    (value: string) => setFormData(prev => ({ ...prev, [field]: value }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Model</CardTitle>
        <CardDescription>
          Add a new AI model to the platform with automatic ELO rating initialization
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 p-4">
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Model Name */}
            <div className="space-y-2">
              <Label htmlFor="model-name">
                Model Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="model-name"
                type="text"
                placeholder="gpt-4-turbo"
                value={formData.name}
                onChange={(e) => updateFormData('name')(e.target.value)}
                required
                disabled={isCreating}
              />
              <p className="text-xs text-gray-500">
                Unique identifier for the model (lowercase, hyphens allowed)
              </p>
            </div>

            {/* Display Name */}
            <div className="space-y-2">
              <Label htmlFor="display-name">
                Display Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="display-name"
                type="text"
                placeholder="GPT-4 Turbo"
                value={formData.displayName}
                onChange={(e) => updateFormData('displayName')(e.target.value)}
                required
                disabled={isCreating}
              />
              <p className="text-xs text-gray-500">
                Human-readable name shown in the interface
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Organization */}
            <div className="space-y-2">
              <Label htmlFor="organization">
                Organization <span className="text-red-500">*</span>
              </Label>
              <Input
                id="organization"
                type="text"
                placeholder="OpenAI"
                value={formData.organization}
                onChange={(e) => updateFormData('organization')(e.target.value)}
                required
                disabled={isCreating}
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={updateFormData('category')}
                disabled={isCreating}
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Logo URL */}
            <div className="space-y-2">
              <Label htmlFor="logo-url">Logo URL</Label>
              <Input
                id="logo-url"
                type="url"
                placeholder="https://example.com/logo.png"
                value={formData.logoUrl}
                onChange={(e) => updateFormData('logoUrl')(e.target.value)}
                disabled={isCreating}
              />
              <p className="text-xs text-gray-500">
                URL to the organization&apos;s logo image
              </p>
            </div>

            {/* Website URL */}
            <div className="space-y-2">
              <Label htmlFor="website-url">Website URL</Label>
              <Input
                id="website-url"
                type="url"
                placeholder="https://openai.com"
                value={formData.websiteUrl}
                onChange={(e) => updateFormData('websiteUrl')(e.target.value)}
                disabled={isCreating}
              />
              <p className="text-xs text-gray-500">
                Official website or documentation
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Advanced language model with enhanced reasoning capabilities..."
              value={formData.description}
              onChange={(e) => updateFormData('description')(e.target.value)}
              disabled={isCreating}
              rows={3}
            />
            <p className="text-xs text-gray-500">
              Brief description of the model&apos;s capabilities
            </p>
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={isCreating} className="gap-2">
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Model...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Create Model
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
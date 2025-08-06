"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2 } from "lucide-react"
import { createBattle } from "@/app/admin/actions"
import { useRouter } from "next/navigation"

interface Model {
  id: string
  name: string
  displayName: string
}

export function BattleManager() {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    prompt: "",
    websiteAUrl: "",
    websiteBUrl: "",
    websiteCUrl: "",
    websiteDUrl: "",
    modelA: "",
    modelB: "",
    modelC: "",
    modelD: "",
  })

  // Mock models - in production, fetch from server
  const models: Model[] = [
    { id: "1", name: "bolt", displayName: "Bolt.new" },
    { id: "2", name: "lovable", displayName: "Lovable" },
    { id: "3", name: "v0", displayName: "v0" },
    { id: "4", name: "cursor", displayName: "Cursor" },
    { id: "5", name: "claude-artifacts", displayName: "Claude Artifacts" },
    { id: "6", name: "figma", displayName: "Figma" },
    { id: "7", name: "framer", displayName: "Framer" },
    { id: "8", name: "webflow", displayName: "Webflow" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const result = await createBattle({
        prompt: formData.prompt,
        websiteAUrl: formData.websiteAUrl,
        websiteBUrl: formData.websiteBUrl,
        websiteCUrl: formData.websiteCUrl || undefined,
        websiteDUrl: formData.websiteDUrl || undefined,
        models: [
          { urlIndex: "A", modelId: formData.modelA },
          { urlIndex: "B", modelId: formData.modelB },
          ...(formData.websiteCUrl && formData.modelC ? [{ urlIndex: "C" as const, modelId: formData.modelC }] : []),
          ...(formData.websiteDUrl && formData.modelD ? [{ urlIndex: "D" as const, modelId: formData.modelD }] : []),
        ],
      })

      if (result.success) {
        // Reset form
        setFormData({
          prompt: "",
          websiteAUrl: "",
          websiteBUrl: "",
          websiteCUrl: "",
          websiteDUrl: "",
          modelA: "",
          modelB: "",
          modelC: "",
          modelD: "",
        })
        router.refresh()
      }
    } catch (error) {
      console.error("Error creating battle:", error)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Battle</CardTitle>
        <CardDescription>
          Add a new battle with up to 4 competing websites
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Prompt */}
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Create a landing page for a SaaS product..."
              value={formData.prompt}
              onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
              required
              rows={3}
            />
          </div>

          {/* Website A */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="websiteA">Website A URL (Required)</Label>
              <Input
                id="websiteA"
                type="url"
                placeholder="https://example.com/website-a"
                value={formData.websiteAUrl}
                onChange={(e) => setFormData({ ...formData, websiteAUrl: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modelA">Model A</Label>
              <Select
                value={formData.modelA}
                onValueChange={(value) => setFormData({ ...formData, modelA: value })}
                required
              >
                <SelectTrigger id="modelA">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Website B */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="websiteB">Website B URL (Required)</Label>
              <Input
                id="websiteB"
                type="url"
                placeholder="https://example.com/website-b"
                value={formData.websiteBUrl}
                onChange={(e) => setFormData({ ...formData, websiteBUrl: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modelB">Model B</Label>
              <Select
                value={formData.modelB}
                onValueChange={(value) => setFormData({ ...formData, modelB: value })}
                required
              >
                <SelectTrigger id="modelB">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Website C (Optional) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="websiteC">Website C URL (Optional)</Label>
              <Input
                id="websiteC"
                type="url"
                placeholder="https://example.com/website-c"
                value={formData.websiteCUrl}
                onChange={(e) => setFormData({ ...formData, websiteCUrl: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modelC">Model C</Label>
              <Select
                value={formData.modelC}
                onValueChange={(value) => setFormData({ ...formData, modelC: value })}
                disabled={!formData.websiteCUrl}
              >
                <SelectTrigger id="modelC">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Website D (Optional) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="websiteD">Website D URL (Optional)</Label>
              <Input
                id="websiteD"
                type="url"
                placeholder="https://example.com/website-d"
                value={formData.websiteDUrl}
                onChange={(e) => setFormData({ ...formData, websiteDUrl: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modelD">Model D</Label>
              <Select
                value={formData.modelD}
                onValueChange={(value) => setFormData({ ...formData, modelD: value })}
                disabled={!formData.websiteDUrl}
              >
                <SelectTrigger id="modelD">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={isCreating} className="gap-2">
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Battle...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Create Battle
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
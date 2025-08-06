import { createClient } from "@/lib/supabase/server"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ToggleModelActive } from "./toggle-model-active"
import { ModelCreationForm } from "./model-creation-form"
import Image from "next/image"

async function getModels() {
  const supabase = await createClient()
  
  const { data: models, error } = await supabase
    .from('models')
    .select(`
      *,
      elo_ratings(*),
      battle_models(count)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching models:', error)
    return []
  }

  return models || []
}

export async function ModelManager() {
  const models = await getModels()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Manage Models</h2>
        <p className="text-gray-600">View and manage AI website builder models</p>
      </div>

      {/* Model Creation Form */}
      <ModelCreationForm />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-center">Battles</TableHead>
              <TableHead className="text-center">Rating</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {models.map((model) => (
              <TableRow key={model.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {model.logo_url ? (
                      <Image
                        src={model.logo_url}
                        alt={model.display_name}
                        width={32}
                        height={32}
                        className="object-contain"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gray-200 rounded" />
                    )}
                    <div>
                      <div className="font-medium">{model.display_name}</div>
                      <div className="text-sm text-gray-500">{model.name}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{model.organization}</TableCell>
                <TableCell>
                  <Badge variant="outline">{model.category}</Badge>
                </TableCell>
                <TableCell className="text-center">
                  {model.battle_models?.length || 0}
                </TableCell>
                <TableCell className="text-center">
                  {Math.round(model.elo_ratings?.[0]?.rating || 1200)}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={model.active ? "default" : "secondary"}>
                    {model.active ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <ToggleModelActive
                    modelId={model.id}
                    isActive={model.active}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
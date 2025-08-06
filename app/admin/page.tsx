import { Suspense } from "react"
import { Header } from "@/components/header"
import { BattleManager } from "@/components/admin/battle-manager"
import { ModelManager } from "@/components/admin/model-manager"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield } from "lucide-react"

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Admin Header */}
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600">Manage battles, models, and settings</p>
          </div>
        </div>

        {/* Admin Tabs */}
        <Tabs defaultValue="battles" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="battles">Battles</TabsTrigger>
            <TabsTrigger value="models">Models</TabsTrigger>
          </TabsList>

          <TabsContent value="battles" className="space-y-6">
            <Suspense fallback={<div>Loading battles...</div>}>
              <BattleManager />
            </Suspense>
          </TabsContent>

          <TabsContent value="models" className="space-y-6">
            <Suspense fallback={<div>Loading models...</div>}>
              <ModelManager />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
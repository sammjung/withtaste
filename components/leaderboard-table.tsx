"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, TrendingUp, TrendingDown, Minus } from "lucide-react"
import Image from "next/image"

interface Model {
  rank: number
  id: string
  name: string
  displayName: string
  organization: string
  logoUrl: string | null
  rating: number
  winRate: number
  gamesPlayed: number
  uncertainty: number
}

interface LeaderboardTableProps {
  models: Model[]
}

export function LeaderboardTable({ models }: LeaderboardTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredModels = models.filter(
    (model) =>
      model.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.organization.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "🥇"
    if (rank === 2) return "🥈"
    if (rank === 3) return "🥉"
    return rank.toString()
  }

  const getRankChange = (rank: number) => {
    // This would come from comparing with previous data
    // For now, showing mock data
    if (rank <= 3) return { change: "up", value: 1 }
    if (rank >= 6) return { change: "down", value: 1 }
    return { change: "same", value: 0 }
  }

  const getConfidenceInterval = (rating: number, uncertainty: number) => {
    const ci = Math.round(uncertainty * 1.96) // 95% confidence interval
    return `±${ci}`
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search models or organizations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-20">Rank</TableHead>
              <TableHead>Model</TableHead>
              <TableHead className="text-right">ELO Rating</TableHead>
              <TableHead className="text-right">Win Rate</TableHead>
              <TableHead className="text-right">Battles</TableHead>
              <TableHead className="text-right">95% CI</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredModels.map((model) => {
              const rankChange = getRankChange(model.rank)
              return (
                <TableRow
                  key={model.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getRankBadge(model.rank)}</span>
                      {rankChange.change === "up" && (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      )}
                      {rankChange.change === "down" && (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                      {rankChange.change === "same" && (
                        <Minus className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {model.logoUrl ? (
                        <div className="w-8 h-8 relative">
                          <Image
                            src={model.logoUrl}
                            alt={model.displayName}
                            fill
                            className="object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded" />
                      )}
                      <div>
                        <div className="font-medium">{model.displayName}</div>
                        <div className="text-sm text-gray-500">
                          {model.organization}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-mono font-medium">
                      {Math.round(model.rating)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-mono">
                        {(model.winRate * 100).toFixed(1)}%
                      </span>
                      {model.winRate > 0.6 && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Strong
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {model.gamesPlayed.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono text-gray-500">
                    {getConfidenceInterval(model.rating, model.uncertainty)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {filteredModels.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No models found matching your search.
        </div>
      )}
    </div>
  )
}
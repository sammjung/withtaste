"use client"

import { formatDistanceToNow } from "date-fns"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, ChevronRight } from "lucide-react"
import Image from "next/image"
import { motion } from "framer-motion"

interface Vote {
  id: string
  createdAt: Date
  battle: {
    prompt: string
  }
  winnerModel: {
    id: string
    displayName: string
    organization: string
    logoUrl: string | null
  }
  loserModel: {
    id: string
    displayName: string
    organization: string
    logoUrl: string | null
  }
}

interface RecentVotesListProps {
  votes: Vote[]
}

export function RecentVotesList({ votes }: RecentVotesListProps) {
  return (
    <div className="space-y-4">
      {votes.map((vote, index) => (
        <motion.div
          key={vote.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="space-y-4">
              {/* Prompt */}
              <div>
                <p className="text-sm text-gray-500 mb-1">Prompt</p>
                <p className="text-gray-700 line-clamp-2">{vote.battle.prompt}</p>
              </div>

              {/* Battle Result */}
              <div className="flex items-center justify-between gap-4">
                {/* Winner */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Trophy className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex items-center gap-3">
                    {vote.winnerModel.logoUrl ? (
                      <Image
                        src={vote.winnerModel.logoUrl}
                        alt={vote.winnerModel.displayName}
                        width={32}
                        height={32}
                        className="object-contain"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gray-200 rounded" />
                    )}
                    <div>
                      <div className="font-medium">{vote.winnerModel.displayName}</div>
                      <div className="text-sm text-gray-500">{vote.winnerModel.organization}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Winner
                  </Badge>
                </div>

                {/* VS */}
                <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />

                {/* Loser */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex items-center gap-3">
                    {vote.loserModel.logoUrl ? (
                      <Image
                        src={vote.loserModel.logoUrl}
                        alt={vote.loserModel.displayName}
                        width={32}
                        height={32}
                        className="object-contain opacity-60"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gray-200 rounded opacity-60" />
                    )}
                    <div className="opacity-60">
                      <div className="font-medium">{vote.loserModel.displayName}</div>
                      <div className="text-sm text-gray-500">{vote.loserModel.organization}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Time */}
              <div className="text-sm text-gray-500">
                {formatDistanceToNow(new Date(vote.createdAt), { addSuffix: true })}
              </div>
            </div>
          </Card>
        </motion.div>
      ))}

      {votes.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No votes yet. Be the first to vote!
        </div>
      )}
    </div>
  )
}
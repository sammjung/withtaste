"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2, SkipForward, CheckCircle, Eye, EyeOff } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import { submitVote, skipBattle } from "@/app/actions"
import Image from "next/image"

interface BattleModel {
  id: string
  displayName: string
  organization: string
  logoUrl: string | null
}

interface Battle {
  battleId: string
  prompt: string
  websiteA: {
    url: string
    model: BattleModel
  }
  websiteB: {
    url: string
    model: BattleModel
  }
}

interface BattleViewProps {
  initialBattle: Battle
}

export function BattleView({ initialBattle }: BattleViewProps) {
  const [battle, setBattle] = useState(initialBattle)
  const [selectedWinner, setSelectedWinner] = useState<"A" | "B" | null>(null)
  const [showModels, setShowModels] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [isVoted, setIsVoted] = useState(false)
  const [votedBattleIds, setVotedBattleIds] = useState<string[]>([])
  const [allBattlesCompleted, setAllBattlesCompleted] = useState(false)

  const handleVote = async (winner: "A" | "B") => {
    if (isVoted || allBattlesCompleted) return

    setSelectedWinner(winner)
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })

    const winnerModel = winner === "A" ? battle.websiteA.model : battle.websiteB.model
    const loserModel = winner === "A" ? battle.websiteB.model : battle.websiteA.model

    startTransition(async () => {
      const result = await submitVote({
        battleId: battle.battleId,
        winnerModelId: winnerModel.id,
        loserModelId: loserModel.id,
        votedBattleIds: votedBattleIds,
      })

      if (result.success) {
        setIsVoted(true)
        const newVotedIds = [...votedBattleIds, battle.battleId]
        setVotedBattleIds(newVotedIds)
        
        if (result.nextBattle) {
          // Wait a bit to show the result
          setTimeout(() => {
            setBattle(result.nextBattle!)
            setSelectedWinner(null)
            setIsVoted(false)
            setShowModels(false)
          }, 1500)
        } else {
          // No more battles available
          setTimeout(() => {
            setAllBattlesCompleted(true)
            setIsVoted(false)
          }, 1500)
        }
      }
    })
  }

  const handleSkip = async () => {
    if (allBattlesCompleted) return
    
    startTransition(async () => {
      const result = await skipBattle(votedBattleIds, battle.battleId)
      if (result.success) {
        // Track that we've seen this battle (even though we skipped it)
        const newVotedIds = [...votedBattleIds, battle.battleId]
        setVotedBattleIds(newVotedIds)
        
        if (result.nextBattle) {
          setBattle(result.nextBattle)
          setSelectedWinner(null)
          setIsVoted(false)
          setShowModels(false)
        } else {
          // No more battles available
          setAllBattlesCompleted(true)
        }
      }
    })
  }

  if (allBattlesCompleted) {
    return (
      <div className="space-y-6">
        <Card className="p-12 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">All Battles Completed!</h2>
          <p className="text-gray-600">
            Thank you for voting! You've completed all available battles for today.
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Check back later for new battles or view the leaderboard to see the current rankings.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Prompt */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Prompt</h2>
        <p className="text-gray-700">{battle.prompt}</p>
      </Card>

      {/* Model Toggle */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowModels(!showModels)}
          className="gap-2"
        >
          {showModels ? (
            <>
              <EyeOff className="w-4 h-4" />
              Hide Models
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              Show Models
            </>
          )}
        </Button>
      </div>

      {/* Battle Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Website A */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {showModels && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center justify-center gap-3"
              >
                {battle.websiteA.model.logoUrl && (
                  <Image
                    src={battle.websiteA.model.logoUrl}
                    alt={battle.websiteA.model.displayName}
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                )}
                <div className="text-center">
                  <div className="font-semibold">{battle.websiteA.model.displayName}</div>
                  <div className="text-sm text-gray-500">{battle.websiteA.model.organization}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="overflow-hidden">
            <div className="aspect-[16/10] bg-gray-100 relative">
              <iframe
                src={battle.websiteA.url}
                className="absolute inset-0 w-full h-full"
                sandbox="allow-scripts allow-same-origin"
                loading="lazy"
              />
            </div>
          </Card>

          <Button
            size="lg"
            className="w-full gap-2"
            onClick={() => handleVote("A")}
            disabled={isPending || isVoted}
            variant={selectedWinner === "A" ? "default" : "outline"}
          >
            {isPending && selectedWinner === "A" && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {isVoted && selectedWinner === "A" && (
              <CheckCircle className="w-4 h-4" />
            )}
            Vote for {showModels ? battle.websiteA.model.displayName : "Option A"}
          </Button>
        </div>

        {/* Website B */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {showModels && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center justify-center gap-3"
              >
                {battle.websiteB.model.logoUrl && (
                  <Image
                    src={battle.websiteB.model.logoUrl}
                    alt={battle.websiteB.model.displayName}
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                )}
                <div className="text-center">
                  <div className="font-semibold">{battle.websiteB.model.displayName}</div>
                  <div className="text-sm text-gray-500">{battle.websiteB.model.organization}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="overflow-hidden">
            <div className="aspect-[16/10] bg-gray-100 relative">
              <iframe
                src={battle.websiteB.url}
                className="absolute inset-0 w-full h-full"
                sandbox="allow-scripts allow-same-origin"
                loading="lazy"
              />
            </div>
          </Card>

          <Button
            size="lg"
            className="w-full gap-2"
            onClick={() => handleVote("B")}
            disabled={isPending || isVoted}
            variant={selectedWinner === "B" ? "default" : "outline"}
          >
            {isPending && selectedWinner === "B" && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {isVoted && selectedWinner === "B" && (
              <CheckCircle className="w-4 h-4" />
            )}
            Vote for {showModels ? battle.websiteB.model.displayName : "Option B"}
          </Button>
        </div>
      </div>

      {/* Skip Button */}
      <div className="flex justify-center">
        <Button
          variant="ghost"
          onClick={handleSkip}
          disabled={isPending}
          className="gap-2"
        >
          <SkipForward className="w-4 h-4" />
          Skip this battle
        </Button>
      </div>
    </div>
  )
}
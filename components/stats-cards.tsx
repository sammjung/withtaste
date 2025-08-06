import { Card } from "@/components/ui/card"
import { Trophy, Users, Swords } from "lucide-react"

interface StatsCardsProps {
  stats: {
    totalVotes: number
    totalBattles: number
    activeModels: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Votes",
      value: stats.totalVotes.toLocaleString(),
      icon: Users,
      description: "Community votes cast",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Models",
      value: stats.activeModels.toString(),
      icon: Trophy,
      description: "AI builders competing",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Battles",
      value: stats.totalBattles.toLocaleString(),
      icon: Swords,
      description: "Head-to-head comparisons",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.title} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {card.title}
                </p>
                <p className="text-3xl font-bold mt-2">{card.value}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {card.description}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${card.bgColor}`}>
                <Icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
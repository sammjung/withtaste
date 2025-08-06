"use client"

import { useState, useTransition } from "react"
import { Switch } from "@/components/ui/switch"
import { toggleModelActive } from "@/app/admin/actions"
import { useRouter } from "next/navigation"

interface ToggleModelActiveProps {
  modelId: string
  isActive: boolean
}

export function ToggleModelActive({ modelId, isActive }: ToggleModelActiveProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [checked, setChecked] = useState(isActive)

  const handleToggle = () => {
    setChecked(!checked)
    startTransition(async () => {
      const result = await toggleModelActive(modelId, !isActive)
      if (result.success) {
        router.refresh()
      } else {
        // Revert on error
        setChecked(isActive)
      }
    })
  }

  return (
    <Switch
      checked={checked}
      onCheckedChange={handleToggle}
      disabled={isPending}
    />
  )
}
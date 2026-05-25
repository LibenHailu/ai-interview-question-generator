"use client"

import { Brain } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"


interface GenerationStatusProps {
  className?: string
}

export function GenerationStatus({ className }: GenerationStatusProps) {
  const [dots, setDots] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."))
    }, 500)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className={cn("flex justify-start", className)}>
      <div className="flex max-w-[80%] items-center gap-2 rounded-lg bg-muted p-3">
        <>
          <Brain size={16} className="animate-pulse" />
          <span className="text-sm text-muted-foreground">Thinking{dots}</span>
        </>
      </div>
    </div>
  )
}

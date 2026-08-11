import { Loader2Icon } from "lucide-react"
import { useEffect } from "react"

export const loading = () => {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = '/'
    }, 6000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="h-screen flex flex-col">
      <div className="flex items-center justify-center flex-1">
        <Loader2Icon />
      </div>
    </div>
  )
}

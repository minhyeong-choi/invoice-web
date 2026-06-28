import { Loader2, Mail, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const

const SIZES = ["lg", "default", "sm", "xs", "icon"] as const

export function ButtonsShowcase() {
  return (
    <div className="flex flex-col gap-8">
      {/* Variants */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">Variants</p>
        <div className="flex flex-wrap gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Sizes */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">Sizes</p>
        <div className="flex flex-wrap items-center gap-3">
          {SIZES.map((size) =>
            size === "icon" ? (
              <Button key={size} size={size}>
                <Plus className="h-4 w-4" />
              </Button>
            ) : (
              <Button key={size} size={size}>
                {size}
              </Button>
            )
          )}
        </div>
      </div>

      <Separator />

      {/* States */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">States</p>
        <div className="flex flex-wrap gap-3">
          <Button disabled>비활성화</Button>
          <Button>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            로딩 중...
          </Button>
          <Button variant="outline">
            <Mail className="mr-2 h-4 w-4" />
            이메일 전송
          </Button>
        </div>
      </div>
    </div>
  )
}

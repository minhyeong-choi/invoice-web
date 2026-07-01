import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "destructive",
] as const

const STATUS_EXAMPLES = [
  { label: "활성", variant: "default" as const },
  { label: "대기중", variant: "secondary" as const },
  { label: "오류", variant: "destructive" as const },
  { label: "초안", variant: "outline" as const },
]

export function BadgesShowcase() {
  return (
    <div className="flex flex-col gap-8">
      {/* Variants */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">Variants</p>
        <div className="flex flex-wrap gap-2">
          {VARIANTS.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* 상태 뱃지 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">상태 표시</p>
        <div className="flex flex-wrap gap-2">
          {STATUS_EXAMPLES.map((item) => (
            <Badge key={item.label} variant={item.variant}>
              {item.label}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* 알림 카운터 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">카운터 뱃지</p>
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative inline-flex">
            <span className="text-sm font-medium">알림</span>
            <Badge className="absolute -top-2 -right-4 h-5 min-w-5 justify-center rounded-full px-1 text-xs">
              3
            </Badge>
          </div>
          <Badge className="rounded-full px-3">New</Badge>
          <Badge variant="outline" className="rounded-full px-3">
            Beta
          </Badge>
          <Badge variant="secondary" className="rounded-full px-3">
            v1.0.0
          </Badge>
        </div>
      </div>
    </div>
  )
}

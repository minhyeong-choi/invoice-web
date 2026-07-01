import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TypographyShowcase } from "@/app/(site)/showcase/sections/typography"
import { ButtonsShowcase } from "@/app/(site)/showcase/sections/buttons"
import { CardsShowcase } from "@/app/(site)/showcase/sections/cards"
import { BadgesShowcase } from "@/app/(site)/showcase/sections/badges"
import { FormsShowcase } from "@/app/(site)/showcase/sections/forms"
import { OverlaysShowcase } from "@/app/(site)/showcase/sections/overlays"
import { FeedbackShowcase } from "@/app/(site)/showcase/sections/feedback"
import { DataShowcase } from "@/app/(site)/showcase/sections/data"

const TABS = [
  { value: "typography", label: "타이포그래피", component: TypographyShowcase },
  { value: "buttons", label: "버튼", component: ButtonsShowcase },
  { value: "cards", label: "카드", component: CardsShowcase },
  { value: "badges", label: "뱃지", component: BadgesShowcase },
  { value: "forms", label: "폼", component: FormsShowcase },
  { value: "overlays", label: "오버레이", component: OverlaysShowcase },
  { value: "feedback", label: "피드백", component: FeedbackShowcase },
  { value: "data", label: "데이터", component: DataShowcase },
] as const

export default function ShowcasePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">컴포넌트 쇼케이스</h1>
        <p className="mt-2 text-muted-foreground">
          스타터킷에 포함된 모든 UI 컴포넌트를 확인하세요.
        </p>
      </div>

      <Tabs defaultValue="typography">
        <TabsList className="flex-wrap h-auto gap-1 mb-8">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((tab) => {
          const Component = tab.component
          return (
            <TabsContent key={tab.value} value={tab.value}>
              <Component />
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}

import { Star, TrendingUp, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

export function CardsShowcase() {
  return (
    <div className="flex flex-col gap-8">
      {/* 기본 카드 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">기본 카드</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>기본 카드</CardTitle>
              <CardDescription>CardHeader + CardContent 조합</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                카드 본문 내용입니다. 정보를 담는 가장 기본적인 컨테이너입니다.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>액션 카드</CardTitle>
              <CardDescription>CardFooter에 버튼 포함</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                하단에 액션 버튼이 있는 카드 형태입니다.
              </p>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button size="sm">확인</Button>
              <Button size="sm" variant="outline">
                취소
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 사용자</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">12,345</p>
              <p className="text-xs text-muted-foreground">
                전월 대비 <span className="text-green-500">+20.1%</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      {/* 프로필 카드 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">프로필 카드</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar>
                <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-base">ShadCN</CardTitle>
                <CardDescription>@shadcn</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Radix UI와 TailwindCSS 기반의 재사용 가능한 컴포넌트 모음
              </p>
            </CardContent>
            <CardFooter className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5" />
                <span>72.1k</span>
              </div>
              <div className="flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>인기</span>
              </div>
              <Badge variant="secondary" className="ml-auto">
                오픈소스
              </Badge>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { contactSchema, type ContactInput } from "@/lib/validations"

export function FormsShowcase() {
  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  function onSubmit(data: ContactInput) {
    toast.success("문의가 접수되었습니다!", {
      description: `${data.name}님, 빠른 시일 내에 답변 드리겠습니다.`,
    })
    form.reset()
  }

  return (
    <div className="flex flex-col gap-8">
      {/* 기본 입력 필드 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          기본 입력 컴포넌트
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-2xl">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="input-basic">일반 Input</Label>
            <Input id="input-basic" placeholder="텍스트를 입력하세요" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="input-disabled">비활성화</Label>
            <Input id="input-disabled" placeholder="비활성화된 입력" disabled />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="select-basic">Select</Label>
            <Select>
              <SelectTrigger id="select-basic">
                <SelectValue placeholder="항목을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="opt1">옵션 1</SelectItem>
                <SelectItem value="opt2">옵션 2</SelectItem>
                <SelectItem value="opt3">옵션 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="textarea-basic">Textarea</Label>
            <Textarea id="textarea-basic" placeholder="여러 줄 텍스트를 입력하세요" rows={3} />
          </div>
        </div>
      </div>

      <Separator />

      {/* Toggle 컴포넌트 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          Toggle 컴포넌트
        </p>
        <div className="flex flex-col gap-4 max-w-sm">
          <div className="flex items-center gap-3">
            <Checkbox id="terms" />
            <label htmlFor="terms" className="text-sm">
              이용약관에 동의합니다
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">알림 수신</p>
              <p className="text-xs text-muted-foreground">이메일 알림을 받습니다</p>
            </div>
            <Switch aria-label="알림 수신 설정" />
          </div>
        </div>
      </div>

      <Separator />

      {/* react-hook-form + zod 예시 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          react-hook-form + Zod 유효성 검사
        </p>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4 max-w-lg"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이름</FormLabel>
                    <FormControl>
                      <Input placeholder="홍길동" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이메일</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="hello@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>제목</FormLabel>
                  <FormControl>
                    <Input placeholder="문의 제목을 입력하세요" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>내용</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="문의 내용을 입력하세요"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>최소 10자 이상 입력해주세요.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-fit">
              문의 전송
            </Button>
          </form>
        </Form>
      </div>
    </div>
  )
}

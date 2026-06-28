import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "컴포넌트 쇼케이스",
}

export default function ShowcaseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

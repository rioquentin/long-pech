import type { ReactNode } from "react"

/** Title and introduction of an account page. */
export default function AccountPageHeader({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <header className="mb-10 border-b border-encre/80 pb-8">
      <h1 className="font-display text-[2.2rem] leading-tight lg:text-[2.6rem]">
        {title}
      </h1>
      {children && (
        <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-encre-2">
          {children}
        </p>
      )}
    </header>
  )
}

type PasswordTemplateProps = {
  title: string
  children: React.ReactNode
}

/** Frame of the "forgotten password" and "new password" pages. */
const PasswordTemplate = ({ title, children }: PasswordTemplateProps) => (
  <article className="bg-craie bg-grain font-text text-encre">
    <div className="content-container pb-24 pt-12 lg:pb-32 lg:pt-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
        Votre compte
      </p>
      <h1 className="mt-5 max-w-[16ch] font-display text-[2.6rem] leading-[1.04] lg:text-[3.5rem]">
        {title}
      </h1>
      <div className="mt-8 max-w-md">{children}</div>
    </div>
  </article>
)

export default PasswordTemplate

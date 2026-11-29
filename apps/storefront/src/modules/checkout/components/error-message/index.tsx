/** An error under a form, in brick red. */
const ErrorMessage = ({
  error,
  "data-testid": dataTestid,
}: {
  error?: string | null
  "data-testid"?: string
}) => {
  if (!error) {
    return null
  }

  return (
    <p
      role="alert"
      className="pt-3 font-text text-[14px] text-brique"
      data-testid={dataTestid}
    >
      {error}
    </p>
  )
}

export default ErrorMessage

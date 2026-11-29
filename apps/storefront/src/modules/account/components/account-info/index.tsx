import { useEffect } from "react"
import { useFormStatus } from "react-dom"

import useToggleState from "@lib/hooks/use-toggle-state"
import SiteButton from "@modules/common/components/site-button"
import { cn } from "@/lib/utils"

type AccountInfoProps = {
  label: string
  currentInfo: string | React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  "data-testid"?: string
}

/**
 * One line of the profile: what is saved now, a « Modifier » button that
 * unfolds the form, and the result of the last save.
 */
const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage = "La modification n'a pas pu être enregistrée. Réessayez.",
  children,
  "data-testid": dataTestid,
}: AccountInfoProps) => {
  const { state, close, toggle } = useToggleState()
  const { pending } = useFormStatus()

  const handleToggle = () => {
    clearState()
    setTimeout(() => toggle(), 100)
  }

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  return (
    <div className="font-text" data-testid={dataTestid}>
      <div className="flex items-start justify-between gap-x-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
            {label}
          </p>
          <div className="mt-1.5 text-[16px] text-encre">
            {typeof currentInfo === "string" ? (
              <span data-testid="current-info">{currentInfo}</span>
            ) : (
              currentInfo
            )}
          </div>
        </div>
        <SiteButton
          variant="ghost"
          onClick={handleToggle}
          type={state ? "reset" : "button"}
          className="shrink-0 text-[12px]"
          data-testid="edit-button"
          data-active={state}
        >
          {state ? "Annuler" : "Modifier"}
        </SiteButton>
      </div>

      <p
        role="status"
        className={cn(
          "overflow-hidden text-[14px] text-encre transition-all duration-300",
          isSuccess ? "mt-3 max-h-20 opacity-100" : "max-h-0 opacity-0"
        )}
        data-testid="success-message"
      >
        {isSuccess ? "Enregistré." : ""}
      </p>
      <p
        role="alert"
        className={cn(
          "overflow-hidden text-[14px] text-brique transition-all duration-300",
          isError ? "mt-3 max-h-20 opacity-100" : "max-h-0 opacity-0"
        )}
        data-testid="error-message"
      >
        {isError ? errorMessage : ""}
      </p>

      <div
        className={cn(
          "transition-[max-height,opacity] duration-300 ease-in-out",
          state
            ? "max-h-[1000px] overflow-visible opacity-100"
            : "max-h-0 overflow-hidden opacity-0"
        )}
        inert={!state}
      >
        <div className="flex flex-col gap-y-5 pt-6">
          {children}
          <div className="flex justify-end">
            <SiteButton
              isLoading={pending}
              type="submit"
              className="w-full sm:w-auto"
              data-testid="save-button"
            >
              Enregistrer
            </SiteButton>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountInfo

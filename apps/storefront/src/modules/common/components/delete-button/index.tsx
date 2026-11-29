import { deleteLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { Spinner, Trash } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useState } from "react"

const DeleteButton = ({
  id,
  children,
  className,
}: {
  id: string
  children?: React.ReactNode
  className?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (id: string) => {
    setIsDeleting(true)
    await deleteLineItem(id)
      .then(notifyCartUpdated)
      .catch((_err) => {
        setIsDeleting(false)
      })
  }

  return (
    <div
      className={clx(
        "flex items-center justify-between text-small-regular",
        className
      )}
    >
      <button
        className="flex cursor-pointer items-center gap-x-1 text-[12px] text-encre-2 transition-colors hover:text-brique"
        onClick={() => handleDelete(id)}
        aria-label={children ? undefined : "Retirer"}
      >
        {isDeleting ? (
          <Spinner className="size-3.5 animate-spin" />
        ) : (
          <Trash className="size-3.5" />
        )}
        <span>{children}</span>
      </button>
    </div>
  )
}

export default DeleteButton

"use client"

import { acceptTransferRequest, declineTransferRequest } from "@lib/data/orders"
import Button from "@modules/common/components/site-button"
import { useState } from "react"

type TransferStatus = "pending" | "success" | "error"

const TRANSFER_ERROR =
  "La demande n'a pas pu être traitée. Elle a peut-être déjà été acceptée ou refusée."

const TransferActions = ({ id, token }: { id: string; token: string }) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [status, setStatus] = useState<{
    accept: TransferStatus | null
    decline: TransferStatus | null
  } | null>({
    accept: null,
    decline: null,
  })

  const acceptTransfer = async () => {
    setStatus({ accept: "pending", decline: null })
    setErrorMessage(null)

    const { success, error } = await acceptTransferRequest(id, token)

    if (error) setErrorMessage(TRANSFER_ERROR)
    setStatus({ accept: success ? "success" : "error", decline: null })
  }

  const declineTransfer = async () => {
    setStatus({ accept: null, decline: "pending" })
    setErrorMessage(null)

    const { success, error } = await declineTransferRequest(id, token)

    if (error) setErrorMessage(TRANSFER_ERROR)
    setStatus({ accept: null, decline: success ? "success" : "error" })
  }

  return (
    <div className="flex flex-col gap-y-4">
      {status?.accept === "success" && (
        <p className="text-encre">Commande rattachée à votre compte.</p>
      )}
      {status?.decline === "success" && (
        <p className="text-encre">Rattachement refusé.</p>
      )}
      {status?.accept !== "success" && status?.decline !== "success" && (
        <div className="flex gap-x-4">
          <Button
            onClick={acceptTransfer}
            isLoading={status?.accept === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            Accepter
          </Button>
          <Button
            variant="secondary"
            onClick={declineTransfer}
            isLoading={status?.decline === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            Refuser
          </Button>
        </div>
      )}
      {errorMessage && <p className="text-brique">{errorMessage}</p>}
    </div>
  )
}

export default TransferActions

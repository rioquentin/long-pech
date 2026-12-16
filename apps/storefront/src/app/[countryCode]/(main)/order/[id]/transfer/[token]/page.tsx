import { Metadata } from "next"

import MessagePage from "@modules/common/components/message-page"
import TransferActions from "@modules/order/components/transfer-actions"

export const metadata: Metadata = {
  title: "Rattacher une commande | Domaine de Long-Pech",
  robots: { index: false },
  referrer: "no-referrer",
}

/** Reached from the e-mail sent to the address of a guest order. */
export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params

  return (
    <MessagePage
      eyebrow="Votre commande"
      title="Rattacher la commande à un compte."
    >
      <p>
        Quelqu&apos;un a demandé à rattacher cette commande à son compte client.
        Si c&apos;est vous, acceptez : elle apparaîtra dans « Vos commandes ».
      </p>
      <p className="mt-4">
        Vous ne reconnaissez pas cette demande ? Refusez-la, ou ignorez-la : la
        commande reste telle quelle.
      </p>
      <div className="mt-8">
        <TransferActions id={id} token={token} />
      </div>
    </MessagePage>
  )
}

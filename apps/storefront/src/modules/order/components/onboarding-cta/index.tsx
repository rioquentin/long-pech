"use client"

import { resetOnboardingState } from "@lib/data/onboarding"
import Button from "@modules/common/components/site-button"

const OnboardingCta = ({ orderId }: { orderId: string }) => {
  return (
    <div className="max-w-4xl h-full bg-calcaire w-full">
      <div className="flex flex-col gap-y-4 center p-4 md:items-center">
        <p className="text-encre text-xl">
          Your test order was successfully created! 🎉
        </p>
        <p className="text-encre-2 text-[13.5px]">
          You can now complete setting up your store in the admin.
        </p>
        <Button
          className="w-fit"
          onClick={() => resetOnboardingState(orderId)}
        >
          Complete setup in admin
        </Button>
      </div>
    </div>
  )
}

export default OnboardingCta

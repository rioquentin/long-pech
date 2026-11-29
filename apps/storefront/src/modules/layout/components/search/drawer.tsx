"use client"

import { Dialog, Transition } from "@headlessui/react"
import React, { Fragment } from "react"

type SearchDrawerProps = {
  isOpen: boolean
  close: () => void
  children: React.ReactNode
}

/** Side panel holding the search, sliding in from the right. */
const SearchDrawer = ({ isOpen, close, children }: SearchDrawerProps) => {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-75" onClose={close}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-encre/30 backdrop-blur-[2px]" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <Transition.Child
              as={Fragment}
              enter="transform transition ease-out duration-300"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transform transition ease-in duration-200"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <Dialog.Panel
                className="pointer-events-auto w-screen max-w-lg"
                data-testid="search-drawer"
              >
                <div className="flex h-full flex-col border-l border-encre/80 bg-craie bg-grain font-text text-encre">
                  <div className="flex items-baseline justify-between px-8 pb-2 pt-8">
                    <Dialog.Title className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
                      Rechercher
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={close}
                      className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2 transition-colors hover:text-encre"
                      data-testid="close-search-drawer"
                    >
                      Fermer
                    </button>
                  </div>
                  {children}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default SearchDrawer

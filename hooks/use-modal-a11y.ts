"use client"

import { useEffect, useRef } from "react"

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "a[href]",
  '[tabindex]:not([tabindex="-1"])',
].join(", ")

type ModalA11yOptions = {
  enabled?: boolean
  initialFocusSelector?: string
}

export function useModalA11y<T extends HTMLElement>(
  onClose: () => void,
  options: ModalA11yOptions = {},
) {
  const { enabled = true, initialFocusSelector } = options
  const rootRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!enabled) return

    const root = rootRef.current
    if (!root) return

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const inertedElements = new Map<HTMLElement, boolean>()
    let current: HTMLElement | null = root
    while (current?.parentElement && current.parentElement !== document.body) {
      const parentElement: HTMLElement = current.parentElement
      for (const sibling of Array.from(parentElement.children)) {
        if (sibling === current || !(sibling instanceof HTMLElement) || inertedElements.has(sibling)) continue
        inertedElements.set(sibling, sibling.inert)
        sibling.inert = true
      }
      current = parentElement
    }

    const getFocusable = () => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      .filter((element) => element.offsetParent !== null || element === document.activeElement)
    const preferredFocus = initialFocusSelector ? root.querySelector<HTMLElement>(initialFocusSelector) : null
    const focusTimer = window.setTimeout(() => {
      (preferredFocus ?? getFocusable()[0])?.focus()
    }, 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const target = event.target instanceof HTMLElement ? event.target : null
        if (target?.closest("[data-modal-escape-boundary=\"true\"]")) return
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== "Tab") return

      const focusable = getFocusable()
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    root.addEventListener("keydown", handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      root.removeEventListener("keydown", handleKeyDown)
      for (const [element, wasInert] of inertedElements) element.inert = wasInert
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [enabled, initialFocusSelector])

  return rootRef
}

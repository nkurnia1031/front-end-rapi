'use client'

import { Toaster as Sonner, ToasterProps } from 'sonner'

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-right"
      closeButton
      className="toaster group layer-toast"
      toastOptions={{
        classNames: {
          toast: 'rounded-lg border-border bg-popover text-popover-foreground shadow-overlay',
          title: 'font-semibold text-foreground',
          description: 'text-muted-foreground',
          closeButton: 'border-border bg-background text-foreground hover:bg-accent',
        },
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }

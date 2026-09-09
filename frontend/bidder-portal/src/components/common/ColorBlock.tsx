import React from 'react'
import { cn } from '../../lib/utils'

interface ColorBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: 'white' | 'slate' | 'navy-tint' | 'bordered'
  eyebrow?: string
  title?: string
  description?: string
  accentBar?: 'navy' | 'red' | 'saffron' | 'none'
}

export const ColorBlock: React.FC<ColorBlockProps> = ({
  children,
  className,
  variant = 'white',
  eyebrow,
  title,
  description,
  accentBar = 'none',
  ...props
}) => {
  const variantStyles = {
    white: 'bg-white border border-slate-200 shadow-subtle',
    slate: 'bg-slate-50/80 border border-slate-200 shadow-subtle',
    'navy-tint': 'bg-slate-50 border border-slate-200 shadow-subtle',
    bordered: 'bg-transparent border border-slate-300',
  }

  const accentBars = {
    none: '',
    navy: 'border-slate-300',
    red: 'border-rose-200 bg-rose-50/20',
    saffron: 'border-amber-200 bg-amber-50/20',
  }

  return (
    <div
      className={cn(
        // Hallmark Rule: Oversized story-block panels (rounded-3xl p-5 sm:p-8 lg:p-12)
        'rounded-3xl p-5 sm:p-8 lg:p-12 relative overflow-hidden transition-all duration-200',
        variantStyles[variant],
        accentBars[accentBar],
        className
      )}
      {...props}
    >
      {(eyebrow || title || description) && (
        <div className="mb-6 lg:mb-8 max-w-3xl">
          {eyebrow && (
            <span className="font-mono text-xs uppercase tracking-widest font-semibold text-cpcl-navy/70 block mb-2">
              {eyebrow}
            </span>
          )}
          {title && (
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-cpcl-navy-dark">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  )
}

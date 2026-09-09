import React from 'react'
import { cn } from '../../lib/utils'

export type BadgeVariant =
  | 'compliant'
  | 'discrepancy'
  | 'flagged'
  | 'under_review'
  | 'msme'
  | 'class_i_mii'
  | 'land_border'
  | 'neutral'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?: 'sm' | 'md'
  dot?: boolean
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'neutral',
  size = 'md',
  dot = false,
  ...props
}) => {
  const variantStyles: Record<BadgeVariant, { bg: string; dot: string }> = {
    compliant: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
      dot: 'bg-emerald-500',
    },
    discrepancy: {
      bg: 'bg-red-50 text-cpcl-red font-semibold border-red-200',
      dot: 'bg-cpcl-red animate-pulse',
    },
    flagged: {
      bg: 'bg-red-50 text-[#de2d26] border-red-200/80 font-semibold',
      dot: 'bg-[#de2d26]',
    },
    under_review: {
      bg: 'bg-sky-50 text-sky-800 border-sky-200',
      dot: 'bg-sky-500 animate-pulse',
    },
    msme: {
      bg: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      dot: 'bg-indigo-600',
    },
    class_i_mii: {
      bg: 'bg-amber-100 text-amber-900 border-amber-300 font-semibold',
      dot: 'bg-amber-600',
    },
    land_border: {
      bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      dot: 'bg-emerald-600',
    },
    neutral: {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      dot: 'bg-slate-400',
    },
  }

  const sizeStyles = {
    sm: 'text-[10px] px-2.5 py-0.5 tracking-wider gap-1',
    md: 'text-xs px-3.5 py-1 tracking-wide gap-1.5',
  }

  const currentStyle = variantStyles[variant]

  return (
    <span
      className={cn(
        // Mandatory pill badge
        'inline-flex items-center rounded-full font-medium border font-sans select-none',
        currentStyle.bg,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full inline-block', currentStyle.dot)} />}
      <span>{children}</span>
    </span>
  )
}

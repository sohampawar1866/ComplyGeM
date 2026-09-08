import React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'destructive' | 'accent' | 'outline' | 'ghost' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    // Hallmark discipline: Strictly rounded-full pill buttons across all variants
    const baseClasses =
      'inline-flex items-center justify-center font-medium tracking-tight rounded-full whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]'

    const variantClasses = {
      primary:
        'bg-cpcl-navy text-white hover:bg-cpcl-navy-light focus:ring-cpcl-navy shadow-sm border border-cpcl-navy',
      destructive:
        'bg-cpcl-red text-white hover:bg-cpcl-red-dark focus:ring-cpcl-red shadow-sm border border-cpcl-red',
      accent:
        'bg-cpcl-saffron text-white hover:bg-cpcl-saffron-dark focus:ring-cpcl-saffron shadow-sm border border-cpcl-saffron',
      secondary:
        'bg-slate-100 text-slate-800 hover:bg-slate-200 focus:ring-slate-300 border border-slate-200',
      outline:
        'bg-white text-cpcl-navy border border-slate-300 hover:bg-slate-50 hover:border-cpcl-navy focus:ring-cpcl-navy shadow-subtle',
      ghost:
        'bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-300 border border-transparent',
    }

    const sizeClasses = {
      sm: 'text-xs px-4 py-1.5 gap-1.5',
      md: 'text-sm px-6 py-2.5 gap-2',
      lg: 'text-base px-8 py-3.5 gap-2.5',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!isLoading && leftIcon}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    )
  }
)

Button.displayName = 'Button'

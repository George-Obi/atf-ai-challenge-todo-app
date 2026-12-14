import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" aria-label="Tickd home" className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#f70035" />
        <path
          d="M9 16.5l4.5 4.5L23 11.5"
          fill="none"
          stroke="#fff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`text-xl font-semibold tracking-[-0.04em] ${inverted ? 'text-background' : 'text-foreground'}`}
      >
        Tickd
      </span>
    </Link>
  )
}

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold transition-colors select-none'

const variants = {
  primary: 'bg-primary text-white hover:bg-primary/85',
  light: 'bg-background text-foreground hover:bg-background/90',
  outlineLight: 'border border-background text-background hover:bg-background/10',
}

const sizes = {
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-base md:text-lg',
}

type ButtonLinkProps = LinkProps & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export function ButtonLink({ variant = 'primary', size = 'md', className = '', ...props }: ButtonLinkProps) {
  return <Link className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
}

export function Accent({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal text-primary">{children}</em>
}

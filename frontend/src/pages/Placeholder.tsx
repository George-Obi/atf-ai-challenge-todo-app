import { ButtonLink, Logo } from '../components/ui'

/** Simple full-page message, used for 404. */
export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted px-4 text-center">
      <Logo />
      <h1 className="text-4xl font-semibold tracking-[-0.05em]">{title}</h1>
      <p className="text-muted-foreground">We couldn’t find that page.</p>
      <ButtonLink to="/">Back home</ButtonLink>
    </div>
  )
}

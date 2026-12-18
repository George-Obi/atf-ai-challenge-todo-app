import { useState } from 'react'
import { deadlineInput } from '../lib/dueDates'
import type { TodoItem } from '../lib/useLists'
import TextForm from './TextForm'

type Props = {
  item?: TodoItem
  onSubmit: (text: string, dueDate?: string | null) => Promise<unknown>
  onCancel?: () => void
}

export default function ItemForm({ item, onSubmit, onCancel }: Props) {
  const initialDue = item?.due_date ? deadlineInput(item.due_date) : ''
  const [due, setDue] = useState(initialDue)

  return (
    <TextForm
      label={item ? 'Item text' : 'New item'}
      submitLabel={item ? 'Save' : 'Add'}
      initial={item?.text}
      placeholder={item ? undefined : 'Add an item'}
      autoFocus={!!item}
      onCancel={onCancel}
      onSubmit={async (text) => {
        // The backend filters dates in Lagos, which uses UTC+01:00 year-round.
        const dueDate = due === initialDue ? undefined : due ? `${due}:00+01:00` : null
        await onSubmit(text, dueDate)
        if (!item) setDue('')
      }}
    >
      <label className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
        Due date and time (WAT, optional)
        <input
          type="datetime-local"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="h-10 min-w-0 max-w-full border border-border bg-background px-3 text-foreground"
        />
      </label>
    </TextForm>
  )
}

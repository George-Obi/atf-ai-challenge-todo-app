const timeZone = 'Africa/Lagos'

const inputFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const displayFormatter = new Intl.DateTimeFormat('en-GB', { timeZone, dateStyle: 'medium', timeStyle: 'short' })

export function deadlineInput(dueDate: string) {
  const [date, time] = inputFormatter.format(new Date(dueDate)).split(' ')
  return `${date}T${time}`
}

export function deadlineLabel(dueDate: string) {
  return `${displayFormatter.format(new Date(dueDate))} WAT`
}

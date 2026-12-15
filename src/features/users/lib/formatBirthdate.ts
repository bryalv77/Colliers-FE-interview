// UTC because a date without time is parsed as UTC midnight: local time could show the day before.
const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

export function formatBirthdate(birthdate: string): string {
  const date = new Date(birthdate)
  return Number.isNaN(date.getTime()) ? birthdate : formatter.format(date)
}

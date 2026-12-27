/** The Dashboard's first words: the time of day on this computer, the person's first name once they're signed in, and their desktop. */
export function greeting(hour: number, name: string | null | undefined, theme: string, state: "new" | "yours" | "saved") {
  const hello = hour < 5 ? "Still up" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening", first = name?.trim().split(/\s+/)[0];
  const about = { new: `${theme} is ready for your first change.`, yours: `You're making ${theme} your own.`, saved: `${theme} is saved in your library.` }[state];
  return `${hello}${first ? `, ${first}` : ""}${hour < 5 ? "?" : "."} ${about}`;
}

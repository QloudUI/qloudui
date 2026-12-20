/*
 * A tiny change to a named part ("make the clock bigger") goes to Claude's small model, at about a twentieth of the price. Every word has to
 * be one of these, so anything with an idea in it ("a clock like a cockpit dial") goes to the big one. What's here must be doable with one or two tools.
 */
const PARTS = "dock clock taskbar icons icon island launcher start corners font accent pointer cursor cursors";
const WORDS = `a an and the it its my to of on in at by is be with please can you could i want make set turn put move show hide use change give have get let keep
 bit little lot much more less bigger smaller larger big small large taller shorter wider thicker thinner round rounded rounder square sharper softer
 left right top bottom middle centre center corner side edge up down off away back visible hidden always size style colour color colours
 pink rose red orange amber gold yellow green mint teal cyan blue purple violet lavender white black grey gray dark light darker lighter brighter
 serif mono tech handwritten condensed modern geometric inter poppins montserrat jetbrains bebas pixel system digital analog analogue stacked ring lcd pills bar hour hours 12 24 12-hour 24-hour date seconds labels menu panel`;
const part = new Set(PARTS.split(" ")), known = new Set([...part, ...WORDS.split(/\s+/)]);
export const isQuick = (said: string) => { const w = said.toLowerCase().match(/[\p{L}\p{N}'#-]+/gu) ?? []; return w.length > 1 && w.length <= 14 && w.some((x) => part.has(x)) && w.every((x) => known.has(x)); };

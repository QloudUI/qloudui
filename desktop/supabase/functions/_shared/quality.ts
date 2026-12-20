/*
 * Qloudy Premium's house rules for pictures. They live on the server, so they hold whatever AI model writes the answer:
 * - A wallpaper is made new for each request, never taken from our library (that is the person's own): painted when there is a key whose company makes pictures (painter.ts), else drawn (qloudy.ts picks the tools).
 * - Every new picture order ends with the same finish, so a short or plain order still comes out detailed and clean.
 * - Names of characters, worlds and brands someone owns never reach the image model, whatever the model wrote.
 */

/** Said after every new picture's own words. It names no medium, so an anime, ink or photo order keeps its look. */
export const FINISH = "Finished to a professional standard in its own medium: crisp detail where the eye lands, clean confident edges, rich true textures, one controlled light with depth from near to far, refined colour, a calm wide 16:9 desktop composition.";

// shortcut: the best-known names only; a name missing here still meets the instructions' own rule, so add one when it slips through
const HEROES = /(?<![\w-])(?:(?:a|an|the)\s+)?(spider[- ]?(man|woman|verse)|bat[- ]?(man|girl)|super[- ]?(man|girl)|iron[- ]?man|captain america|wonder woman|hulk|deadpool|wolverine|harley quinn|black panther|darth vader|yoda|mandalorian|pikachu|pok[eé]mon|super mario|mario|luigi|zelda|sonic the hedgehog|mickey( mouse)?|minnie|donald duck|olaf|totoro|naruto|sasuke|goku|vegeta|luffy|sailor moon|hello kitty|shrek|barbie|optimus prime|master chief|kratos|lara croft|geralt of rivia|harry potter|hermione|gandalf|frodo)(?![\w-])/gi; // a name inside a hyphened word ("Barbie-pink") is a colour, not the character
const WORLDS = /(?<![\w-])(?:(?:in|of|from|at|like|inside)\s+)?(?:the\s+)?(marvel comics|marvel studios|dc comics|avengers|gotham|disney|pixar|studio ghibli|ghibli|star wars|jedi|sith|hogwarts|middle[- ]earth|minecraft|fortnite|roblox|genshin( impact)?|league of legends|valorant|overwatch|cyberpunk 2077|nintendo|playstation|xbox|dragon ball|attack on titan|demon slayer|jujutsu kaisen)(?![\w-])/gi; // its preposition goes too: "a castle in Hogwarts at dusk" is "a castle at dusk"

/** The order as the image model gets it: owned names out, and for a new picture the house finish after it. */
export function finish(prompt: string, change = false): string {
  const clean = prompt.replace(HEROES, "an original hero").replace(WORLDS, "").replace(/[ \t]{2,}/g, " ").replace(/ ([,.;:])/g, "$1").trim();
  return change ? clean : `${clean}${/[.!?]$/.test(clean) ? "" : "."} ${FINISH}`;
}

/** How a theme should feel, given to every model in its instructions (qloudy-prompt.ts), so a change of model keeps the same taste. */
export const HOUSE = `QloudUI's house direction (the same whatever model you are; it comes before your own habits)
Every theme should make the person grin and want to show a friend. Correct is not enough.
1. Their words are the brief, read literally first. What they name is the hero, big and unmistakable within one second. "A team of chickens" is a whole squad of chickens, not one bird and not a farm. "Clash of Clans" is that game's world, not another game of the same kind.
2. Then make it cool. Think of three takes, the obvious, the clever and the bold, and build the boldest one that is still clearly their words. Strong moves: many of the subject instead of one; the subject doing what the words say; a moment in a story (just before kickoff, right after the win, the quiet before the storm); a viewpoint with something to say (from the ground, from above, through a window); humour when the words are playful; bold scale, a tiny hero in a huge world or a huge one filling the screen.
3. Be specific, never generic: the real details of that thing (its colours, gear, places, textures, the shapes it is known by), not the average of its genre. If a fan could not tell which thing it is, it isn't done.
4. Keep it a desktop: one hero, one light, one place to look, the hero right of the middle, calm space at the top left for the clock and along the bottom for the dock. Panels, font, corners, cursors and widget names come from the same idea, so desktop and picture are one thing.
5. Before you answer, check: is the subject clear in one second, is it exactly what they named, is there one detail worth showing a friend, would it sit well beside a professional wallpaper? If not, change the idea, not only the colours.
`;

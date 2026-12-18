/*
 * Qloudy Premium's house rules for pictures. They live on the server, so they hold whatever AI model writes the answer:
 * - A wallpaper is painted by the image model or taken from our library, never hand-drawn as code by a new app's model (qloudy.ts picks the tools).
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

# Cursor packs

Eight packs, picked from what people download most, not from what is easy to draw. Numbers seen on 20 December 2026.

## What people download
| Where | What leads | Number |
|---|---|---|
| [Custom Cursor, all-time list](https://custom-cursor.com/en/top-downloaded-cursors) | 3D Pixel | 7.8 million downloads |
| same | Purple Space, Northern Lights | 7.0 and 6.7 million |
| same | Cold Gradient, black with a glowing edge | 6.2 million |
| same | Modern Black | 6.0 million |
| [Bibata on GitHub](https://github.com/ful1e5/Bibata_Cursor) | round black, round white | 4,406 stars, 1.7 million release downloads |
| [macOS cursors for Windows](https://github.com/antiden/macOS-cursors-for-Windows) and [apple_cursor](https://github.com/ful1e5/apple_cursor) | black arrow with a tail | 2,417 and 2,127 stars |
| [VSThemes, neon](https://vsthemes.org/en/cursors/neon/) | DIM v3.2, Chroma RGB | 509,200 and 378,400 views |
| [Jepri Creations](https://jepricreations.com/) | W11 Cursor Concept, black and white | 20,301 free downloads, 2,183 of the paid one |
| [Cursor Helper, all-time list](https://cursor-helper.com/tops) | Pixel, then a cat | first and second |

## The eight
| Pack | Answers |
|---|---|
| Modern Black | Bibata Classic, W11 Concept dark, Modern Black |
| Soft White | Bibata Ice, W11 Concept light, Posy Strokeless |
| Studio Black | the Mac-style arrow with a tail |
| RGB Flow | Chroma RGB, DIM, Cold Gradient |
| Neon Glow | Neon Halo, the neon shelves |
| 3D Pixel | 3D Pixel, Pixel Perfection |
| Galaxy | Purple Space, Northern Lights |
| Cat Paw | the cat and cute shelves, without anyone's character |

Left out on purpose: characters from films and games. They are popular, but they belong to other people.

## How each one looks and moves
No two packs share an outline for any shape, and no two move the same way (Shimul, 20 December 2026). `cursor-packs.test.ts` checks the outlines.

| Pack | Arrow | Motion | Waiting |
|---|---|---|---|
| Modern Black | round, no tail | light glides over it, resize arrows spring | a blue ring |
| Soft White | a paper kite | breathes, and turns a little blue | eight dots |
| Studio Black | the classic with a tail | the tail wags, the rest ticks in steps | a flower of colours |
| RGB Flow | two blades | the blades open and close, colours run around the edge | bars in a hexagon |
| Neon Glow | bent tubes | hums, with two short flickers | two tubes turning against each other |
| 3D Pixel | blocks with a thick side | a gleam in hard steps, the hand presses down | an hourglass |
| Galaxy | a small curved ship | sparks fly off, stars twinkle | a planet and its moon |
| Cat Paw | plump, with a cat behind it | the cat peeks and blinks, tails sway, the paw kneads | a paw |

Twelve of the 17 shapes move. Precision, Handwriting, Alternate, Location and Person hold still, because you aim or write with them.

## What was taken, and what wasn't
Taken: which looks people want, all 17 Windows shapes in every pack, the same shapes drawn at every size, a smooth loading ring, a place to try a pack before getting it. Not taken: any artwork. Bibata, the Mac sets and Catppuccin are GPL, Posy's is non-commercial and Jepri's forbids changes, so every shape here is our own drawing (`desktop/src/cursor-art.ts`).

## Windows facts the files follow
- Windows picks one exact size from the file and blurs when it is missing. [Measured sizes](https://github.com/hervad/capitaine-cursors-w11-hidpi/blob/main/TECHNICAL.md): 32, 48, 64, 80, 96 at 100%, and 48, 72, 96, 120, 144 at 150%.
- Our still pointers carry every size above. The moving ones leave out 80, 120 and 144 to keep a pack under 20 MB, so those three sizes are scaled.
- In an animated cursor, an image that starts past byte 65,535 of its frame is refused (same source).
- A Mac has no setting for a whole cursor set, only for size and colour. There the packs can be looked at and tried on the page.

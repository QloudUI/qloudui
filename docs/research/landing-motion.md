# What good sites do with motion, and what we took

Looked at on 26 December 2026 in a browser, by eye. Ideas only: no drawings, texts or code from any of these sites are used.

| Where | What it does well | What we took |
|---|---|---|
| [Duolingo](https://www.duolingo.com/) | Buttons have a thick darker lip that goes flat when you press. Characters stand beside the text and react to it. | Our buttons are keys. Qloudy sits beside what you read. |
| [Revolut](https://www.revolut.com/) | One huge headline over one full-screen picture, and one card with a live value. | One thing per screen. Real, live values in the demo. |
| [Apple](https://www.apple.com/) | Calm facts and a very large product. | The demo screen is as wide as the page. The Premium part is three facts and one card. |
| [0xadiyat.com](https://www.0xadiyat.com/) (sent by Shimul) | A small character peeks over headings and moves to what you look at. | A small Qloudy flies to the text you point at. His looks, words and moves are our own. |

Three sources on how it should feel:

- Apple, [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) (WWDC 2025) and [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) in its design guidelines: glass is for controls and never lies on glass, colour marks the main action, and the light starts under the finger. Our buttons follow this in `desktop/src/glass.css`.
- Apple, [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) (WWDC 2018): answer when the finger goes down, let every movement be interrupted, and carry speed over into the next one. The drops, the small cloud and the demo button all follow this.
- Josh W. Comeau, [Building a Magical 3D Button](https://www.joshwcomeau.com/animation/3d-button/): how a lip, a face and a quick press make a flat button feel real. We started there; the glass kept the quick press and dropped the lip.

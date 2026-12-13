# The profile's QR code: references and choices

Seen 13 December 2026. Nothing here was copied; each entry says what it taught us.

| Reference | What we took |
|---|---|
| Michael Murphy, "Perceptual Shift", 1,252 hanging balls that form an eye from one spot: https://mymodernmet.com/michael-murphy-perceptual-shift | The main idea: drops that look scattered until you see them from the right side |
| Multi-view wire art, one object with two pictures: https://techart.nthu.edu.tw/wp-content/uploads/2019/11/Multi-view-wire-Art.pdf | Two exact pictures from two sides are possible with few pieces |
| Voxel QR tree: https://github.com/nguyenhanhatminh0105-hue/voxel-qr-tree | Test by reading real pixels with two different readers. A mirrored code can fool a test |
| QR city: https://leonelkrea.com/en/case-studies/ciudad-qr | No perspective while the code is facing you, or it stops reading |
| Seasonal QR: https://github.com/gabriel0139/seasonal-qr | Dark drops on a light ground, and no gaps between them at rest |

Trees and cities seen from above already exist, so we left them alone. We found no QR code built as a two-sided sculpture.

How it works: each drop sits where a dark square of the code (x, y) meets a dot of the photo (z, y). A 37 × 37 code needs 1,369 drops. The code is in `desktop/src/sculpture.ts`, and the turning in `desktop/src/spin.ts`, shared with the medals.

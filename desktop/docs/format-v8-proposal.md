# Theme format 8: credits and licences

Status: built on 16 Dec 2026, after Shimul asked for every stage of the roadmap to be built. Built in src/schema/theme.ts and, by the same rules, in crates/theme.

## Why

A theme file named its pictures, cursors, sounds and icons, but not who made them or whether they may be shared. Someone who installs a theme, or makes their own from it, had no way to find out.

## What changes

Every file a theme lists may carry `credit`, with at least one of three parts:

- `creator`: 1 to 40 characters, the same rule as a theme's name, and no hidden characters, because it's shown beside a link.
- `licence`: one of the ids below.
- `source`: an https:// web address of at most 300 characters, with no sign-in part, spaces or hidden characters. The app never fetches it. It's shown in full, and opens only when someone clicks it.

| Licence id | Shown as | Use it when |
|---|---|---|
| `own-work` | Own work | the theme's maker made the file |
| `cc0` | CC0 | its maker gave up their rights with CC0 |
| `public-domain` | Public domain | it's old enough, or never had a copyright |
| `cc-by-4.0` | CC BY 4.0 | it may be shared with credit |
| `cc-by-sa-4.0` | CC BY-SA 4.0 | it may be shared with credit, under the same licence |
| `cc-by-nc-4.0` | CC BY-NC 4.0 | it may be shared with credit, but not sold |
| `site-licence` | The site's own licence | it comes from a picture site with its own terms |
| `permission` | Used with permission | its maker said yes |
| `unknown` | Licence not known | nobody could find out |

`metadata` may carry `remixOf`: the `id` of the published Marketplace theme this one was made from, and the `name` it had then.

Credits are the word of the theme's maker. The app doesn't check them, and the import review says whose words they are.

In the app, the Files page edits credits for the theme's own pictures. What's inside, the import review and the list of changes between versions show them all.

## Compatibility

- `schemaVersion` becomes 8 only for a theme with a credit or `remixOf`. Every other file keeps the version it had.
- A version 8 file opened in an older build is refused with "made for a newer QloudUI".
- A file with a credit or `remixOf` that says a version below 8 is refused, naming `schemaVersion`.
- Publishing draws each picture again, so its fingerprint and file name change. Its credit stays.

## Not in this format

- A check on `compatibility.minimumRuntimeVersion`. It was meant for a runtime with its own version, but the part that applies themes ships inside the app, so `minimumAppVersion` already covers it. Files that open today could also stop opening. The field stays required and unused.
- Setting `remixOf`. The format holds it and the app shows it, but nothing fills it in yet. That belongs to installing from the Marketplace.
- Editing credits for cursors, sounds and icons on a page of their own. Developer tools can edit them in the theme file.

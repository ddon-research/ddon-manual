# Recovered & Reconstructed Manual UI Assets

UI elements missing from Wayback Machine captures that are deterministically reconstructible from `archive/manual/` specs and existing sibling sprites (`SOURCES.md` covers extracted client buttons; `SOURCES-ICONS.md` covers extracted game HUD/map/status icons).

Nothing under `archive/` is modified.

## Reconstructed Files (25)
| Manual Path | Purpose | Size | Basis / Specification |
|---|---|---|---|
| `manual/img/numicon/06.png` – `26.png` (21 files) | Screen callout badges `⑥`–`㉖` | 48x48 RGB PNG (rendered 24x24) | Pixel-matched to archived `archive/manual/img/numicon/01.png`–`05.png` (2px `#ffffff` border, `#e70015` fill, bold centered white numerals) |
| `manual/img/QR_MemberSite.gif` | Official Members Site QR code (`PhotoMode.html`) | 165x165 GIF89a | ISO/IEC 18004 V2-M QR encoding `https://members.dd-on.jp/` matching caption text |
| `manual/img/QR_PlayManual.gif` | Play Manual QR code (`index.html`) | 165x165 GIF89a | ISO/IEC 18004 V2-L QR encoding `https://members.dd-on.jp/manual/` |
| `manual/img/ctrl/options.png` | DualShock 4 `OPTIONS` button (`Controller.html`) | 110x30 RGBA PNG (rendered 55x15) | Palette/bevel matched to `archive/manual/img/ctrl/select.png` & `touchpad.png` |
| `manual/img/ctrl/option.png` | DualShock 4 `OPTION` inline icon (`TutorialGuide.html`, `ViewMap.html`) | 48x48 RGBA PNG (rendered 24x24) | Palette/bevel matched to `archive/manual/img/ctrl/maru.png` |

## Deferred Third-Party Middleware Logos (Not Fabricated)
Verified absent from all `D:\ddon-*` repositories and `D:\ddon-web-archive`:
- `manual/img/logo_access.jpg`, `logo_netfront.jpg`, `logo_dolby.jpg`, `logo_soundelux.jpg` (`Right.html`, `237x113`) — third-party registered trademarks left as `<MissingImg>` rather than invented.

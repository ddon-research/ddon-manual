# Recovered Manual Button & Key Icons

Extracted verbatim from Capcom Season 2 client font atlases (`DDON_02030010`) using `ddon-client-explorer.exe` and `tools/extract-client-buttons.mjs`.
Nothing under `archive/` is modified; `tools/port.mjs` falls back to `recovered/manual/` only when `archive/manual/` lacks an image.

## Client Sources
- Button/Key/Mouse sheets: documented below (`tools/extract-client-buttons.mjs`).
- Status/Element/Map/Status-Effect icons: documented in [`SOURCES-ICONS.md`](SOURCES-ICONS.md) (`tools/extract-client-icons.mjs`).
- Icon name -> glyph code table: `rom/ui/gui_cmn.arc` -> `ui/00_font/ddobtn.gii` (`rGUIIconInfo`)
- PlayStation controller sheet: `rom/launcher/ui/l_gui_cmn.arc` -> `ui/00_font/button_ps3.gfd` + `button_ps3_00..02_ID_HQ.tex`
- Windows gamepad / keyboard / mouse sheet: `rom/ui/gui_cmn_win.arc` -> `ui/00_font/button_win.gfd` + `button_win_00..02_ID_HQ.tex`

## Extracted Files (35)
| Manual Path | Label | `ddobtn.gii` Name | Size | Client Archive Source |
|---|---|---|---|---|
| `manual/img/ctrl/sankaku.png` | △ | `PAD_RU` (12405) | 24x24 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/l2.png` | L2 | `PAD_L2` (12414) | 33x17 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/l3.png` | L3 | `PAD_L3` (12416) | 24x24 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/r3.png` | R3 | `PAD_R3` (12417) | 24x24 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/start.png` | START | `PAD_START` (12418) | 26x15 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/houkou.png` | 方向キー | `PAD_KEY` (12422) | 20x20 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/zenhoukou.png` | 方向キー上下左右 | `PAD_K_ARROW` (12424) | 20x20 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/jouge.png` | 方向キー上下 | `PAD_K_UPDOWN` (12425) | 20x20 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/sayuu.png` | 方向キー左右 | `PAD_K_SIDE` (12426) | 20x20 | `rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex` |
| `manual/img/ctrl/1.png` | 1 | `PAD_RU` (12405) | 24x24 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/ctrl/6.png` | 6 | `PAD_L2` (12414) | 33x17 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/ctrl/10.png` | 10 | `PAD_START` (12418) | 30x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/ctrl/w_l.png` | Lボタン | `PAD_L3` (12416) | 24x24 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/ctrl/w_r.png` | Rボタン | `PAD_R3` (12417) | 24x24 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/c.png` | C | `KB_C` (67) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/ctrl.png` | Ctrl | `KB_CTRL` (114) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/end.png` | End | `KB_END` (121) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/enter.png` | Enter | `KB_ENTER` (110) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/f1.png` | F1 | `KB_F1` (97) | 33x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/f8.png` | F8 | `KB_F8` (104) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/f9.png` | F9 | `KB_F9` (105) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/f10.png` | F10 | `KB_F10` (106) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/f12.png` | F12 | `KB_F12` (108) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/hidari.png` | ← | `KB_ARW_L` (12369) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/migi.png` | → | `KB_ARW_R` (12373) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/ue.png` | ↑ | `KB_ARW_T` (12371) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/sita.png` | ↓ | `KB_ARW_B` (12375) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/home.png` | Home | `KB_HOME` (118) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/q.png` | Q | `KB_Q` (81) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/r.png` | R | `KB_R` (82) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/tab.png` | Tab | `KB_TAB` (111) | 32x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/v.png` | V | `KB_V` (86) | 35x15 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/lclick.png` | 左クリック | `MOUSE_CL_L` (12354) | 20x18 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/rclick.png` | 右クリック | `MOUSE_CL_R` (12356) | 20x18 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |
| `manual/img/key/wheelclick.png` | マウスホイールボタン | `MOUSE_WHL_1` (12358) | 20x18 | `rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex` |

## Community Wiki Figures
- `manual/img/fig/Pledge010.jpg` — `718×404`, `148,152` bytes, SHA-256 `d5e9b28258fb` ← visually verified official Japanese Dragon Force (`竜力の継承`) screen from `ddon.wdfiles.com/local--files/manual:pledge/Pledge010.jpg`.

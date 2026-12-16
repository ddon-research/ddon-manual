# Recovered Manual Status, Element, Map & Status-Effect Icons

Extracted from Capcom Season 2 client textures and `.gui` layout definitions (`DDON_02030010`) using `ddon-client-explorer.exe` and `tools/extract-client-icons.mjs`.
Nothing under `archive/` is modified.

## Extracted Files (71)
| Manual Path | Label | Size | Client Archive Source |
|---|---|---|---|
| `manual/img/status/offline.png` | オフライン | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/online.png` | オンライン | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/away.png` | 離席中 | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/busy.png` | 取り込み中 | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/entryBoard.png` | エントリーボード登録中 | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/facility.png` | イベント中 | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/contents.png` | コンテンツ中 | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/leader.png` | パーティー参加中（リーダー） | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/status/party.png` | パーティー参加中（メンバー） | 20x20 | `rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui` |
| `manual/img/element/honoo.png` | 炎属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/koori.png` | 氷属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/kaminari.png` | 雷属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/yami.png` | 闇属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/zan.png` | 斬属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/sei.png` | 聖属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/sha.png` | 射属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/element/da.png` | 打属性 | 24x24 | `rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex` |
| `manual/img/mapicon/10.png` | プレイヤー位置 | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 0) |
| `manual/img/mapicon/07.png` | パーティ | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 5) |
| `manual/img/mapicon/39.png` | パーティ石化 | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 6) |
| `manual/img/mapicon/38.png` | パーティ消失 | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 7) |
| `manual/img/mapicon/23.png` | 敵 | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 31) |
| `manual/img/mapicon/19.png` | 採集 | 41x41 | `rom/ui/gui_cmn.arc` -> `ui/02_map/mmapicon01_ID.tex` (`icon_map.gui` add_icon) |
| `manual/img/mapicon/26.png` | ダンジョンへの入り口 | 25x25 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 68) |
| `manual/img/mapicon/34.png` | 野良拠点の家 | 24x24 | `rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 67) |
| `manual/img/mapicon/37.png` | 目標地点 | 54x54 | `rom/ui/gui_cmn.arc` -> `ui/02_map/mmapicon01_ID.tex` (`icon_map.gui` frame 8) |
| `manual/img/statusicon/48.png` | 毒 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 0) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/47.png` | 遅延 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 1) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/46.png` | 睡眠 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 2) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/45.png` | 気絶 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 3) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/44.png` | 水濡れ | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 4) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/43.png` | 油濡れ | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 5) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/42.png` | 封印 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 6) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/41.png` | 呪い | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 7) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/40.png` | 軟化 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 8) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/39.png` | 石化 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 9) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/38.png` | 延焼 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 10) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/37.png` | 凍結 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 11) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/36.png` | 感電 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 12) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/35.png` | 聖吸 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 13) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/34.png` | 闇霧 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 14) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/32.png` | 炎防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 16) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/31.png` | 氷防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 17) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/30.png` | 氷防低下(雷防低下) | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 18) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/29.png` | 聖防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 19) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/28.png` | 闇防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 20) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/27.png` | 物攻低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 21) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/26.png` | 物防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 22) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/25.png` | 魔攻低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 23) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/24.png` | 魔防低下 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 24) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/02.png` | 弱化 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 46) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/23.png` | 物攻上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 25) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/22.png` | 物防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 26) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/21.png` | 魔攻上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 27) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/20.png` | 魔防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 28) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/19.png` | 吹き飛ばし力上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 29) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/18.png` | 耐久力上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 30) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/17.png` | 生命治癒力上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 31) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/16.png` | 炎防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 32) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/15.png` | 氷防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 33) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/14.png` | 雷防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 34) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/13.png` | 聖防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 35) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/12.png` | 闇防上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 36) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/11.png` | 炎攻付加 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 37) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/10.png` | 氷攻付加 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 38) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/09.png` | 雷攻付加 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 39) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/08.png` | 聖攻付加 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 40) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/07.png` | 闇攻付加 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 41) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/06.png` | 体力上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 42) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/05.png` | スタミナ上昇 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 43) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |
| `manual/img/statusicon/01.png` | 強化 | 26x26 | `rom/ui/gui_cmn.arc` -> `ui/00_common/joutai_icon_ID.tex` (cell 47) + `ui/01_hud/hud00_ID.tex` + `icon_status.gui` |

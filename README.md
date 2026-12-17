# Game Play · 游戏馆

[打开游戏馆](https://ivanyangyangxi.github.io/Game_Play/)

| 游戏 | 在线试玩 | 更多 |
| --- | --- | --- |
| 浮灯纪行 · 第七次日出 | [进入游戏](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/) | [新手教学](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/#school) · [放映室](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/review/) · [离线版](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/Sunrail-V16.zip) |

## 添加和更新游戏

每个游戏占用一个独立的一级目录，使用固定的英文项目名。版本更新复用原目录，避免已有链接失效。

1. 将发行版放到 `<游戏目录>/`，入口为 `index.html`。脚本、模型、音频、放映室、下载包和许可随游戏放置，用相对路径引用。
2. 在根目录 `index.html` 的 `main` 内新增一张游戏卡片，在本表补充链接。更新单个游戏时，发布脚本只写入它自己的子目录。
3. 以 `/Game_Play/<游戏目录>/` 为基路径测试访问，核对存档键名与其他游戏隔离。保留根目录的 `.nojekyll` 和用于旧版书签的 `404.html`。

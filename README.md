# Game Play · 游戏馆

[打开游戏馆](https://ivanyangyangxi.github.io/Game_Play/)

| 游戏 | 在线试玩 | 更多 |
| --- | --- | --- |
| 暖阳牧场 | [进入牧场](./warm_ranch/) | 3D 经营 · 触屏与键鼠 |
| 浮灯纪行 · 第七次日出 | [进入游戏](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/) | [新手教学](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/#school) · [放映室](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/review/) · [离线版](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/Sunrail-V16.zip) |

## 添加和更新游戏

每个游戏占用一个独立的一级目录，使用固定的英文项目名。版本更新复用原目录，避免已有链接失效。

1. 将发行版放到 `<游戏目录>/`，入口为 `index.html`。脚本、模型、音频、放映室、下载包和许可随游戏放置，用相对路径引用。
2. 在根目录 `index.html` 的 `main` 内新增一张游戏卡片，在本表补充链接。更新单个游戏时，发布脚本只写入它自己的子目录。
3. 以 `/Game_Play/<游戏目录>/` 为基路径测试访问，核对存档键名与其他游戏隔离。保留根目录的 `.nojekyll` 和用于旧版书签的 `404.html`。

## 山雀云

两款游戏共用一套邮箱账号，分别存档。无需账号可直接试玩。游戏服务使用山雀引擎 52847dc 或更新版本，在仓库根目录运行：

```sh
aige cloud serve warm_ranch chronicles_the_seventh_sunrise --port 7391 --data ../game-data
```

服务端设置 AIGE_DATABASE_URL 可连接 Supabase PostgreSQL；只在托管平台配置该变量，不提交数据库信息。GitHub Pages 只承载静态内容，独立域名部署时需要把两份 game.json 的 cloud.endpoint 配置为山雀云的 HTTPS 根地址，并在服务端登记网页来源，推荐同源部署。未连接后台时仅保留本机游玩。浮灯纪行在首次邮箱登录时可勾选导入本机主线、第二章和教学记录，已有云存档不会覆盖。

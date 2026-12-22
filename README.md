# <img src="./shanque_emo.png" width="40" alt="山雀"> Game Play · 游戏馆

[打开游戏馆](https://ivanyangyangxi.github.io/Game_Play/)

| 游戏 | 在线试玩 | 更多 |
| --- | --- | --- |
| 烤肠摊日记 · 富士山夜摊 | [开始营业](https://ivanyangyangxi.github.io/Game_Play/fuji_grill/) | 竖屏经营 · 本机存档 |
| 夜市小摊日记 | [进入夜市](https://ivanyangyangxi.github.io/Game_Play/kao_chang_diary/) | 竖屏经营 · 本机存档 |
| 暖阳牧场 | [进入牧场](./warm_ranch/) | 3D 经营 · 触屏与键鼠 |
| 浮灯纪行 · 第七次日出 | [进入游戏](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/) | [新手教学](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/#school) · [放映室](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/review/) · [离线版](https://ivanyangyangxi.github.io/Game_Play/chronicles_the_seventh_sunrise/Sunrail-V18.zip) |

## 邮箱注册

暖阳牧场、浮灯纪行和夜市小摊日记共用山雀云账号。烤肠摊日记与夜市小摊日记均可免登录试玩，进度分别保存在当前浏览器。注册只使用邮件确认链接。请在 Supabase 的 URL Configuration 中将 Site URL 和允许回跳的网址设为 `https://ivanyangyangxi.github.io/Game_Play/confirm/`。保留[确认页](./confirm/)，玩家确认后回游戏用密码登录。重发后请只打开最新一封邮件。

## 添加和更新游戏

每个游戏占用一个独立的一级目录，使用固定的英文项目名。版本更新复用原目录，避免已有链接失效。

1. 将发行版放到 `<游戏目录>/`，入口为 `index.html`。脚本、模型、音频、放映室、下载包和许可随游戏放置，用相对路径引用。
2. 在根目录 `index.html` 的 `main` 内新增一张游戏卡片，在本表补充链接。更新单个游戏时，发布脚本只写入它自己的子目录。
3. 以 `/Game_Play/<游戏目录>/` 为基路径测试访问，核对存档键名与其他游戏隔离。保留根目录的品牌原图 `shanque_emo.png` 和网页图标 `shanque-128.png`，游戏入口按目录深度相对引用。保留 `.nojekyll` 和用于旧版书签的 `404.html`。

## 山雀云

暖阳牧场与浮灯纪行共用 Supabase 邮箱账号，游戏进度分开保存。免登录可直接试玩，浮灯纪行首次登录时可选导入本机主线、第二章和教学记录。若云端已有记录，优先读取云端。收到确认邮件时请按邮件提示确认后再回游戏登录。

GitHub Pages 只托管静态内容。两份 game.json 的 cloud.endpoint 指向山雀云 Edge Function，登记的正式来源为 https://ivanyangyangxi.github.io。自行托管时请先登记自己的来源，再切换运行地址。本地独立试玩请用单独副本，把两份 cloud.endpoint 留空后运行：

```sh
aige cloud serve warm_ranch chronicles_the_seventh_sunrise --port 7391 --data ../game-data
```

本地库不与线上互通。不要把数据库连接、密钥或 OAuth 数据放进发布目录。

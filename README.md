# Morrow

海外每日塔罗与情绪陪伴 APP。第四阶段已实现真实的本地功能，保留第三阶段的四页 UI、主题和 Expo Router 导航。

## 环境与启动

项目位置：F:\morrow。Node.js 24 LTS，继续使用 React Native + Expo SDK 58 + TypeScript + Expo Router。

```powershell
cd F:\morrow
npm.cmd start
```

手机使用支持当前 SDK 的 Expo Go，同一 Wi-Fi 下扫码。iPhone 的 Expo Go 与电脑 Expo CLI 使用同一 Expo 账号。首次获取项目时用 `npm.cmd ci` 安装锁定依赖。

开发中新增原生模块后，请完整重新加载 Expo Go 中的项目。本阶段没有 Supabase、AI API 或云端数据服务。

## 本地功能

- Daily Tarot：78 张英文牌义，含 22 张大阿卡那与四组各 14 张小阿卡那；随机卡牌及正逆位。按设备本地 YYYY-MM-DD 日期每天保存一次；同日重启不会重抽。先写入 AsyncStorage，再播放翻牌动画并显示预设解读。支持系统减少动态效果设置；跨日/回到前台更新日期。
- Journal：保存情绪、正文、三个反思问题及各自答案；一日一条，可更新。历史列表可切换日期编辑，并通过确认框删除。与同日抽牌自动关联，先写日记后抽牌也会补充关联；不抽牌也能保存。已打开的日记草稿跨午夜仍保留原日期，可通过 Back to Today 切换当天。
- Healing Audio：保留本地音频，支持播放、暂停、关闭与重开；关闭时停止并归零，离开页面/进入后台暂停。
- Profile：昵称、生日、性别、头像、关注主题，以及原有邮箱和地点均可保存；昵称为必填，其余可留空。照片缩放为 320×320 JPEG，将图片数据直接存储，避免临时 URI 失效。亦可选择内置符号头像。
- Growth：由保存的数据计算数量、连续天数、近七天情绪图、日历、历史牌和周总结。缺少情绪记录的日期留空；无记录不生成虚构统计。日历支持回看月份。

## 数据结构与规则

类型定义：src/types/models.ts 中的 UserProfile、DailyTarot、DailyJournal、LocalData。

AsyncStorage 存储键：@morrow/local-data/v1。带版本的数据包含个人资料及以本地日期为键的抽牌/日记字典。日记的 tarotDate 只关联相同日期。ISO 时间只用于创建/更新时间戳，不用于判定自然日。

写操作通过同一个队列执行，并在每次写入前重新读取，避免当前应用内快速点击/同时保存造成重复抽牌或覆盖其他记录。保存成功提示只在 AsyncStorage 写入成功后显示。读取损坏或未知版本的数据会停止写入并显示重试入口，不静默清空。

连续天数：从今天开始向前计数；如果今天尚未记录，则从昨天开始；昨天也没有记录则为零。更新同一天的日记不增加数量。周总结使用含今天在内最近七个本地日期，只描述已保存的情绪次数、平均分和首末记录差异，不填补缺失日期。

本地数据不跨设备同步，网页与 Expo Go 数据分别存储。AsyncStorage 为本地未加密存储；清除应用数据或卸载应用会影响本地记录。本阶段未实现备份、导出或云端恢复。

## 检查命令

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:local
npx.cmd expo install --check
```

`test:local` 使用 Node 内置测试运行器和独立存储适配器，不接触用户的 Expo Go 数据。编译及测试临时文件位于 .expo/local-tests，已被 Git 忽略。测试包括 78 张牌完整性、并发抽牌、每日锁定、跨日、真实文件恢复、时区/DST、日记关联/编辑/删除、存储失败、损坏保护、资料校验、真实统计和空状态。

## 手机验收

1. 第一次进入 Growth 应显示零条日记、空图和空历史牌。
2. 在未抽牌时选择情绪、输入日记及至少两个问题的答案，保存；完全关闭 Expo Go 后重开，确认恢复。
3. Today 抽牌后记下名称、正逆位和解读；关闭重开/重新加载，确认内容相同且不能重抽。
4. 回到 Journal，确认当天卡牌已关联；更新正文和情绪，保存后 Growth 应同步变化。
5. 编辑 Profile 的昵称、生日、性别、头像和关注主题，保存并重开确认保留；无效生日不应通过。
6. Journal 的 Your past pages 可打开已有日期编辑；删除一条可丢弃的测试日记并确认，Growth 数量、日历和情绪点应同步移除，抽牌结果应仍保留。
7. 播放、暂停、关闭音频，再打开应从开头开始；切换页面和后台应暂停。
8. 下一个自然日 Today 应能抽新牌，前一天保留在 Growth；跨日与夏令时已有自动化测试覆盖。无需修改日常手机系统时间来完成验收。
9. 四页正常切换，英文文案、配色、卡框与原布局保持一致。照片选择器和原生音频行为请分别在 Android/iOS 实机确认。

验收重启时不要卸载 Expo Go 或清除应用数据，这两种操作不等同于关闭重开。

## GitHub Pages 作品集部署

### 卡牌建议、历史回顾与音乐更新

Journal 心情选择、历史详情及 Growth 月历使用同一套原创 SVG 心情图标。日记保存后，月历对应日期直接显示心情；修改或删除记录后同步更新，支持查看往月。无记录的日期不填充心情，金色小点继续表示已有卡牌。图例保留五种英文心情名称，日期的无障碍标签包含心情名称。

- Today 的幸运色、色块和穿搭建议按 78 张牌分别预设，并保存到新抽牌记录中。旧记录按已保存的卡牌 ID 和正逆位计算建议，不重抽、不清空存储。
- Growth 的历史卡牌和日历中有记录的日期可点击，打开同一天的卡牌解读、幸运色、穿搭、情绪、完整日记和反思回答；弹窗中的 Edit This Journal 可进入对应日期编辑。只有卡牌或只有日记的日期也能回顾。
- Journal 顶部 Review Past Entries 可展开已保存的历史日记；日期通过现有 `/journal?date=YYYY-MM-DD` 路由传递，不增加静态页面路径。编辑原日期不会创建重复记录。
- Healing Audio 包含 Quiet orbit、Moonlit tide、Dawn drift 三首原创本地合成音频。Shuffle Sound 随机选择另一首，避免紧接着重复。音频循环播放；进入 Journal 尝试自动播放，离开、进入后台或关闭播放器会暂停。重新进入 Journal 会打开并恢复播放；手动暂停在当前页面内保持暂停。
- 浏览器可能要求用户先点击才能有声播放。遇到拦截时展示英文提示，点击 Play 即可重试，不绕过浏览器限制。Android/iOS 的静音模式播放通过 Expo Audio 的 audio mode 配置处理，不启用后台播放。
- 新增两首音频可用 `node scripts/generate-ambient.cjs` 确定性重新生成，不依赖外部下载。

验收：选择不同历史卡牌比对颜色与穿搭；点击往月日历记录，查看完整日记并编辑、保存、刷新；在 Journal 观察自动播放进度，连续随机切换，暂停/关闭后确认不会自行重启；切换到 Growth 确认停止，回到 Journal 确认恢复。清空浏览器策略下首次自动播放被限制时，确认提示与 Play 按钮可用。

当前部署目标：GitHub 仓库 `Oxixy-dd/morrow`，项目路径前缀 `/morrow`。公开仓库上传需在账号登录和公开文件检查完成后执行。

本地构建与验证：

```powershell
npm.cmd run audit:public
npm.cmd run build:pages
npm.cmd run check:pages
npm.cmd run preview:pages
```

构建保存在 `dist`（本机完整路径 `F:\morrow\dist`）。严格静态预览地址为 `http://localhost:4173/morrow/`；不使用 SPA 路由回退。`journal.html`、`growth.html`、`profile.html` 同时生成对应目录的 `index.html`，支持 GitHub Pages 的目录路由和刷新。`public/.nojekyll` 会被复制到构建目录。

`app.config.ts` 仅在构建脚本设置 `MORROW_GITHUB_PAGES=1` 时启用 `experiments.baseUrl=/morrow`。平时的 `npm start`、Expo Go 和原生构建不设置该值，继续使用原路径。不要把 `/morrow` 手动拼到页面中的 Router 跳转地址里，Expo 会在 Web 生产构建时处理。

部署使用 `.github/workflows/deploy-pages.yml`。仓库 Settings → Pages → Source 选择 GitHub Actions；推送 `main` 后执行锁定依赖安装、TypeScript、ESLint、本地数据测试、公开文件检查、静态构建和 Pages 部署。只有通过检查的构建才会发布。GitHub Pages 使用 HTTPS。

后续更新流程（在账号认证可用后）：

```powershell
cd F:\morrow
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:local
npm.cmd run audit:public
npm.cmd run build:pages
npm.cmd run check:pages
git add -A
git commit -m "Update Morrow website"
git push origin main
```

然后在仓库 Actions 中查看 Deploy Morrow to GitHub Pages 的运行结果。手动重新部署可使用该工作流的 Run workflow 按钮。`dist` 不提交源码仓库，而由 Actions 每次重新生成并上传为 Pages artifact。

公开范围：源码、构建脚本、自动化测试、依赖锁文件及项目资源。`.gitignore` 排除 node_modules、`.expo`、dist、工作目录、环境变量、凭据、数据库和日志。网页内保存的数据在访问者浏览器的 AsyncStorage/localStorage 中，不会被打包上传；本地、网页公开域名和 Expo Go 的记录互不共享。

图片沿用 Expo 模板并保留 MIT 许可；卡牌和图标为项目 SVG 代码，音频为本项目合成。当前 Web 使用系统字体，没有额外分发的字体文件。公开资源说明见 `public/THIRD_PARTY_NOTICES.txt`。账号授权 Token 不存入本仓库。

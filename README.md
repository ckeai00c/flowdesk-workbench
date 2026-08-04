# FlowDesk 工作台

一个本地优先的个人/小团队工作台原型，用于管理今日重点、任务、项目、时间线、日历、资料库、网站导航、导入总结、模板和复盘。

## 当前版本说明

- 当前代码是纯静态网页：`index.html`、`styles.css`、`app.js`。
- 数据默认保存在浏览器本地 `localStorage`。
- 默认示例数据已清空，打开后是干净工作台。
- 内置模板不是示例数据，是可复用功能。
- 导入页支持 Word `.docx`、Excel `.xlsx/.xls`、文本、Markdown、CSV、JSON 和 HTML。
- 文件可以点击选择，也可以直接拖入导入区域上传。
- 日程截图 `.png/.jpg/.webp` 可以拖入导入页，浏览器端 OCR 会识别日期、时间和标题，并生成可同步到任务与日历的日程草稿；首次使用需要联网加载 OCR 组件。
- Word/Excel 会在浏览器本地提取文本，再进行摘要、行动项、风险和结论整理。
- Excel 导入会根据你的总结要求先筛选相关行，例如填写“日语”会优先整理日语/日文/日本語相关内容，避免混入只属于西语、英语、法语等无关语言的记录。
- 对“项目在 A 列、语种在 B 列、后面横向日期列排任务”的时间线表，导入页可以抽取指定语种的时间线；点击同步后会自动创建项目、任务，并把任务日期同步到日历。
- 任务页默认按项目收纳显示，支持标签库、延期状态、批量归档和批量删除；项目进度会优先根据关联任务自动计算。
- 项目页支持拖动排序；网站导航分类支持下拉选择，并可新增、删除分类。
- 任务支持日期、开始时间、结束时间和重复规则，适合每周五周会这类固定安排；项目支持开始/结束日期。
- 首页只展示近 7 天重点，完整任务排期放到时间线页，可按项目、负责人或分类查看。
- 模板会真实创建项目和任务，并可包含固定时间、重复规则和标签。
- 当前导入总结是本地规则增强版，适合快速整理工作安排、进度、行动项和风险；如果要更像真正的 AI 助理，需要后续接 OpenAI API 或 Supabase Edge Function。
- 扫描版 PDF、图片型 Word、受保护文件暂不支持，需要后续接 OCR 或 AI 文件解析。
- 人员管理入口已暂时收起；负责人字段仍保留，方便任务和项目继续分配责任人。
- 如果要给实习生/组员多人共用，需要接 Supabase 或其他后端数据库。

## 本地预览

在 VSCode 打开本文件夹后，可以直接双击 `index.html` 打开。

也可以用本地服务预览：

```bash
python3 -m http.server 8791
```

然后打开：

```text
http://127.0.0.1:8791
```

## 推到 GitHub

在 VSCode 终端里执行：

```bash
git init
git add .
git commit -m "Initial FlowDesk workbench"
```

然后去 GitHub 新建一个空仓库，比如：

```text
flowdesk-workbench
```

把 GitHub 页面给你的远程地址替换到下面命令里：

```bash
git branch -M main
git remote add origin https://github.com/YOUR_NAME/flowdesk-workbench.git
git push -u origin main
```

## 用 GitHub Pages 上线

1. 打开 GitHub 仓库。
2. 进入 `Settings`。
3. 找到 `Pages`。
4. `Build and deployment` 选择：
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. 保存。

几分钟后 GitHub 会给你一个访问地址，通常类似：

```text
https://YOUR_NAME.github.io/flowdesk-workbench/
```

## Supabase 说明

当前网页已支持轻量云同步：本地仍会立刻保存，同时在配置 Supabase 后，会把整份工作台数据作为快照同步到云端。正式多人账号、精细权限和成员邀请可以后续继续升级。

### 部署版怎么配置云同步

GitHub Pages 上线后，不要把 `config.local.js` 上传到 GitHub。线上网页第一次打开时这样做：

1. 打开部署后的工作台网页。
2. 点击右上角 `数据`。
3. 点击 `云同步设置`。
4. 粘贴：
   - `Supabase Project URL`
   - `anon public key` / `publishable key`
   - 你自己设置的 `同步口令`
5. 点击 `保存并连接`。
6. 如果这是第一台设备，点击 `同步云端`；如果是新设备，点击 `拉取云端`。

这些配置只保存在当前浏览器，不会提交到 GitHub。其他电脑或手机想同步同一个工作台，就在网页里填写同一组三项配置。

### Supabase 操作步骤

1. 打开 Supabase 官网并登录。
2. 点击 `New project`。
3. 填写：
   - Project name: `flowdesk`
   - Database Password: 设置一个强密码并保存好
   - Region: 选择离你和团队最近的区域
4. 等待项目创建完成。
5. 进入左侧 `SQL Editor`。
6. 新建一个 query。
7. 打开本项目里的 `supabase/schema.sql`，复制全部内容。
8. 粘贴到 Supabase SQL Editor。
9. 点击 `Run`。
10. 进入左侧 `Table Editor`，确认已经生成这些表：
    - `workspaces`
    - `workspace_members`
    - `people`
    - `projects`
    - `tasks`
    - `plans`
    - `resources`
    - `links`
    - `inbox_items`
    - `daily_starts`
    - `reviews`
    - `weekly_reviews`
    - `flowdesk_cloud_states`

### 本地开发配置 Supabase

如果你只是在本机预览，也可以在 VSCode 打开 `config.local.js`，填入你自己的 `Project URL`、`anon public key` / `publishable key` 和 `syncKey`。

示例：

```js
window.FLOWDESK_SUPABASE_CONFIG = {
  url: "https://xxxx.supabase.co",
  anonKey: "你的 anon public key 或 publishable key",
  syncKey: "自己设置一个不容易猜到的同步口令"
};
```

不要把 `service_role` / `secret key` 放进 `config.local.js`，也不要粘到网页的云同步设置里。

### 怎么同步

- 平时修改任务、项目、日历后，网页会先本地保存，再自动同步云端。
- 左下角会显示保存状态。
- `数据` 菜单里可以点击 `云同步设置` 修改当前设备的 Supabase 配置。
- `数据` 菜单里可以手动点击 `同步云端`。
- 换设备时，填好同样的 Supabase 配置和 `syncKey` 后，可以在 `数据` 菜单里点击 `拉取云端`。

### Supabase API 信息在哪里

后续接入前端时，需要这两个信息：

1. 进入 Supabase 项目。
2. 左侧进入 `Project Settings`。
3. 打开 `API`。
4. 复制：
   - `Project URL`
   - `anon public key`

不要把 `service_role` key 放到前端代码里。

### 文件存储

如果资料库要真正上传文件：

1. 进入左侧 `Storage`。
2. 点击 `New bucket`。
3. bucket 名称建议：`flowdesk-resources`。
4. 先保持 private。
5. 后续前端上传文件时，把文件路径保存到 `resources.storage_path`。

### 登录方式

建议先用邮箱登录：

1. 左侧进入 `Authentication`。
2. 打开 `Providers`。
3. 确认 `Email` 开启。
4. 如果只想邀请团队成员，先关闭公开注册，后续用邀请或手动创建用户。

建议上线顺序：

1. 先用 GitHub Pages 上线静态版。
2. 你自己试用 1-2 天，确认模块逻辑。
3. 创建 Supabase 项目并建表。
4. 增加登录、团队空间、共享数据、权限。
5. 再邀请实习生/组员使用。

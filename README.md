# 一件 · 待办与学习

一件是一个本地优先的个人空间，把待办和学习安排在同一个网页里。界面为 Windows 蓝主题的液态玻璃风格，支持深浅模式、自定义背景和弹簧过渡动画。

线上体验：<https://harmo1027.github.io/OneThing_ToDo/>

## 功能

### 总主页

- 从总主页进入「待办」或「学习系统」，并查看待办概况。
- 深浅主题、自定义背景、背景磨砂、卡片磨砂和卡片透明度均可调节并记住。

### 待办

- 瀑布流卡片：分组（支持新建与删除，删除时待办移至「未分组」）、拖拽、置顶、完成／撤回、优先级、截止日期与自动色阶。
- 计划日历：按截止日期查看；今天蓝色、有截止日期紫色，支持圆形／圆角与大小调节。
- 每日任务、Markdown、DOCX／PDF／PPT 及常用图片附件。
- 已删除区域：支持恢复、单条彻底删除和清空。
- 全部待办与每日任务可导出、导入。

### 学习系统

- 课表：导入 JSON 后按周查看，支持单周筛选与移动端按天视图。
- 点击课程记录当天学习内容，自动同步到「知识内容」和「艾宾浩斯」。
- 艾宾浩斯：独立记忆条目，按 1／3／7／15 天节点复习打卡；完成全部节点的记忆会收进「已完成记忆」。
- 专注钟：1–180 分钟倒计时，可选择一件待办作为专注目标。

## 快速开始

需要 Node.js 20 或更高版本，无需安装依赖。

Windows 可双击 `启动待办.cmd`，或在项目目录运行：

```bash
node start.mjs
```

然后访问 <http://127.0.0.1:4173>，使用期间保持命令窗口打开。直接打开 `index.html` 也能使用，但数据只保存在浏览器；本地文件保存和附件需要本地服务。

可用 `TODO_PORT` 修改端口，用 `TODO_DATA_DIR` 修改保存目录。

## 数据与隐私

默认保存到系统「文档」目录下的 `Todo` 文件夹，包含索引、待办 JSON 和 `.attachments/` 附件。应用不使用账号或云端，数据不会上传；GitHub Pages 版本仅使用浏览器存储。

导出的待办 JSON、个人课表和保存目录不要提交到仓库。`.gitignore` 已排除常见本地数据、测试数据和课表文件。

## 项目结构

```text
index.html app.js styles.css task-rules.js markdown.js   # 前端
server.mjs workspace-store.mjs start.mjs 启动待办.cmd   # 本地服务与启动
tests/                                                  # 单元与浏览器测试
.github/workflows/pages.yml                             # GitHub Pages 部署
```

## 测试

```bash
node tests/run-tests.mjs   # 20 项单元测试 + 24 个浏览器套件
```

测试按顺序运行，输出到已忽略的 `tests/.test-data`。默认使用本机 Edge 和 Playwright；可用 `TODO_EDGE`、`TODO_PLAYWRIGHT` 指定路径。

## License

MIT，见 [LICENSE](LICENSE)。

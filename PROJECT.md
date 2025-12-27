# 图片字幕生成器 - 项目说明

## 📋 项目概述

这是一个纯前端实现的图片字幕生成工具，允许用户为图片快速添加多行字幕，实时预览效果并下载生成的图片。

## 🎯 核心功能

### 1. 图片处理
- ✅ 支持 PNG、JPG、JPEG、GIF 格式
- ✅ 从图片底部按比例裁剪字幕背景
- ✅ 裁剪条平铺显示（不拉伸变形）

### 2. 字幕编辑
- ✅ 支持多行字幕输入
- ✅ 每行字幕对应一个裁剪条
- ✅ 支持添加/删除字幕行

### 3. 样式自定义
- ✅ 内置常见中文字体（微软雅黑、宋体、黑体、楷体）
- ✅ 英文字体支持（Arial、Times New Roman 等）
- ✅ 字体大小可调（16-72px）
- ✅ 文字颜色自定义
- ✅ 文字阴影效果

### 4. 视觉效果
- ✅ 黑色蒙版（可调透明度，默认10%）
- ✅ 文字水平和垂直居中
- ✅ 实时预览
- ✅ 图片缩放和平移

### 5. 用户体验
- ✅ 拖拽上传图片
- ✅ 自动保存历史设置
- ✅ 响应式设计（支持移动端）
- ✅ 一键下载图片

## 📁 项目结构

```
subtitle-generator/
├── index.html                 # 入口HTML文件 (NEW)
├── src/
│   ├── App.tsx               # 主应用组件
│   ├── App.css               # 全局样式
│   ├── main.tsx              # React入口
│   └── utils/
│       ├── imageUtils.ts     # 图片处理核心
│       └── storageUtils.ts   # 本地存储工具
├── package.json              # 项目配置 (UPDATED)
├── vite.config.ts            # Vite配置 (UPDATED)
├── tsconfig.json             # TypeScript配置
├── tsconfig.node.json        # Node环境配置 (UPDATED)
├── README.md                 # 完整文档
├── RUN.md                    # 运行指南 (NEW)
├── PRD.md                    # 产品需求文档
└── PROJECT.md               # 项目说明 (本文件)
```

## 🚀 快速开始

### 安装依赖
```bash
cd "D:\xiangmuwenjian\字幕生成器\subtitle-generator"
npm install
```

### 运行项目
```bash
npm run dev
```

查看 `RUN.md` 获取详细运行指南。

## 🛠️ 技术栈

- **框架**：React 18 + TypeScript
- **构建工具**：Vite
- **图片处理**：HTML5 Canvas API
- **样式**：纯 CSS
- **存储**：localStorage

## 💡 核心算法

### 图片合成流程

```typescript
// 1. 创建画布
const canvas = document.createElement('canvas')
const ctx = canvas.getContext('2d')

// 2. 计算尺寸
const cropHeight = img.height * (settings.cropPercentage / 100)
const totalCropHeight = cropHeight * textLines.length

canvas.width = img.width
canvas.height = img.height + totalCropHeight

// 3. 绘制原图
ctx.drawImage(img, 0, 0)

// 4. 循环处理每行字幕
for (let i = 0; i < textLines.length; i++) {
    // a. 绘制裁剪条
    ctx.drawImage(img, 0, img.height - cropHeight, img.width, cropHeight,
                  0, img.height + i * cropHeight, img.width, cropHeight)

    // b. 绘制黑色蒙版
    ctx.fillStyle = `rgba(0, 0, 0, ${settings.maskOpacity / 100})`
    ctx.fillRect(0, img.height + i * cropHeight, img.width, cropHeight)

    // c. 绘制文字
    ctx.font = `${textStyle.fontSize}px ${textStyle.fontFamily}`
    ctx.fillStyle = textStyle.color
    ctx.fillText(textLines[i], img.width / 2, img.height + i * cropHeight + cropHeight / 2)
}
```

## 🔧 配置说明

### 默认参数

```typescript
// 默认文字样式
defaultTextStyle = {
  fontFamily: 'Microsoft YaHei',  // 微软雅黑
  fontSize: 32,                   // 32px
  color: '#FFFFFF',               // 白色
  shadow: true,                   // 启用阴影
  shadowColor: '#000000',
  shadowBlur: 4,
  shadowOffsetX: 2,
  shadowOffsetY: 2
}

// 默认字幕设置
defaultSubtitleSettings = {
  cropPercentage: 20,             // 裁剪20%
  maskOpacity: 10                 // 蒙版10%
}
```

### 自定义配置

所有设置都支持实时修改并自动保存。

## 📱 响应式设计

### 桌面端
- 左侧70%：图片预览区域
- 右侧30%：控制面板
- 支持缩放和拖拽查看细节

### 移动端
- 上下布局：图片在上方，控制在下方
- 可滚动控制面板
- 优化触摸交互

## 💾 数据持久化

应用使用 localStorage 自动保存：
- textStyle（文字样式设置）
- subtitleSettings（字幕设置）
- textLines（字幕文字内容）

下次打开页面时自动恢复上次设置。

## 🔍 开发说明

### 组件结构

```tsx
function App() {
  // 状态管理
  const [imageFile, setImageFile]      // 图片文件
  const [textLines, setTextLines]      // 字幕行
  const [textStyle, setTextStyle]      // 文字样式
  const [settings, setSettings]        // 字幕设置
  const [previewUrl, setPreviewUrl]    // 预览图URL
  const [scale, setScale]              // 缩放比例
  const [position, setPosition]        // 图片位置

  // 核心函数
  const handleFileUpload()            // 上传图片
  const handleDownload()              // 下载图片
  const generatePreview()             // 生成预览
}
```

### 工具函数

- `processImageWithSubtitles` - 核心图片处理函数
- `saveSettings` / `loadSettings` - 设置保存/加载
- `validateImageFile` - 图片格式验证
- `downloadImage` - 下载处理后的图片

## 📋 功能实现对照表

| 功能模块 | 实现状态 | 文件位置 |
|---------|---------|----------|
| 图片上传 | ✅ 完成 | App.tsx |
| 裁剪设置 | ✅ 完成 | App.tsx, imageUtils.ts |
| 文字输入 | ✅ 完成 | App.tsx |
| 文字样式 | ✅ 完成 | App.tsx |
| 蒙版设置 | ✅ 完成 | App.tsx, imageUtils.ts |
| 实时预览 | ✅ 完成 | App.tsx, useEffect |
| 缩放拖拽 | ✅ 完成 | App.tsx |
| 图片下载 | ✅ 完成 | App.tsx, imageUtils.ts |
| 设置保存 | ✅ 完成 | storageUtils.ts |
| 响应式设计 | ✅ 完成 | App.css |
| 错误处理 | ✅ 完成 | App.tsx |
| 加载动画 | ✅ 完成 | App.css |

## 🎯 待办事项

- [x] 项目初始化
- [x] 核心功能开发
- [x] UI设计与实现
- [x] 响应式适配
- [x] 性能优化
- [ ] 单元测试（可选）
- [ ] E2E测试（可选）
- [ ] PWA支持（可选）
- [ ] 国际化支持（可选）

## 🐛 已知问题

暂无

## 🔒 浏览器兼容性

| 浏览器 | 最低版本 | 测试状态 |
|--------|---------|---------|
| Chrome | 80+ | ✅ 支持 |
| Firefox | 75+ | ✅ 支持 |
| Safari | 13+ | ✅ 支持 |
| Edge | 80+ | ✅ 支持 |

## 📄 相关文档

- [PRD.md](./PRD.md) - 产品需求文档
- [README.md](./README.md) - 详细使用说明
- [RUN.md](./RUN.md) - 运行和部署指南

## 🤝 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

MIT License - 详见 LICENSE 文件

## 👨‍💻 作者

Claude (Anthropic) - 项目初始版本

## 🙏 致谢

- React 团队 - 优秀的前端框架
- Vite 团队 - 极速的构建工具
- Canvas API - 强大的图片处理能力

---

**最后更新**: 2025-12-27
**版本**: v1.0.0
**状态**: ✅ 功能完备，可投入使用

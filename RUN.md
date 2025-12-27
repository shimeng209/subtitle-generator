# 运行指南

## 环境要求

- Node.js 16+
- npm 或 yarn

## 安装依赖

```bash
npm install
```

## 开发模式运行

```bash
npm run dev
```

应用将在 http://localhost:3000 启动，并自动打开浏览器。

## 构建生产版本

```bash
npm run build
```

构建完成后，所有文件会在 `dist/` 目录。

## 预览构建结果

```bash
npm run preview
```

## 本地运行（无需构建）

如果你不想使用开发服务器，也可以直接构建后打开 `dist/index.html`：

```bash
npm run build
# 然后使用浏览器打开 dist/index.html
```

## 快速测试

安装完成后，直接运行：

```bash
npm run dev
```

如果看到启动成功信息：

```
VITE v5.0.8  ready in 123 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose network
  ➜  press h + enter to show help
```

即可在 http://localhost:3000 访问应用。

## 文件结构

```
subtitle-generator/
├── index.html              # 主入口文件
├── src/
│   ├── App.tsx            # 主应用组件
│   ├── App.css            # 全局样式
│   ├── main.tsx           # React入口
│   └── utils/
│       ├── imageUtils.ts  # 图片处理工具
│       └── storageUtils.ts # 存储工具
├── package.json
├── vite.config.ts
├── tsconfig.json
├── README.md
└── RUN.md                 # 运行指南（本文件）
```

## 常见问题解决

### 1. 端口被占用

如果端口3000被占用，可以在 vite.config.ts 中修改：

```typescript
server: {
  port: 3001, // 修改为其他端口
  open: true
}
```

### 2. 依赖安装失败

尝试清除缓存后重新安装：

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 3. 构建失败

确保 TypeScript 编译没有错误：

```bash
npx tsc --noEmit
```

### 4. 浏览器打不开

检查是否支持 ES modules 和 modern JavaScript，建议使用 Chrome 80+, Firefox 75+, Safari 13+, Edge 80+。

## 生产部署

构建完成后，将 `dist/` 目录下的所有文件部署到任意静态服务器：

- Nginx
- Apache
- GitHub Pages
- Netlify
- Vercel
- 任何支持静态文件的 CDN

示例 nginx 配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/subtitle-generator/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

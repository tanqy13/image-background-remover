# Image Background Remover - MVP 需求文档

**版本：** v1.0  
**日期：** 2026-04-09  
**作者：** Qy  

---

## 一、产品概述

### 1.1 产品名称
Image Background Remover（图片背景消除工具）

### 1.2 目标关键词
`image background remover`（面向海外英语用户）

### 1.3 产品定位
一款轻量、免费（或 Freemium）的在线图片去背景工具，用户上传图片即可一键去除背景，无需注册，无需下载软件。

### 1.4 商业目标
- 通过 SEO 获取自然流量
- 提供免费基础功能 + 付费高清下载/批量处理来变现
- 作为海外独立站被动收入项目

---

## 二、核心功能（MVP 范围）

### 2.1 功能列表

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 图片上传 | P0 | 支持拖拽 / 点击上传，格式：JPG、PNG、WEBP |
| 背景消除 | P0 | 调用 Remove.bg API 处理图片 |
| 结果预览 | P0 | 透明背景预览，支持棋盘格显示透明区域 |
| 图片下载 | P0 | 下载 PNG 格式（透明背景） |
| 内存处理 | P0 | 图片不落盘，全程内存流式处理 |
| 错误提示 | P0 | API 失败 / 文件过大 / 格式不支持时友好提示 |
| 多语言（英文） | P0 | 界面默认英文，面向海外用户 |

### 2.2 MVP 明确不做
- 用户注册 / 登录
- 图片存储 / 历史记录
- 批量处理
- 自定义背景替换（二期）
- 移动端 App

---

## 三、技术方案

### 3.1 整体架构

```
用户浏览器
    │
    │ 上传图片（multipart/form-data）
    ▼
后端服务（Node.js / Next.js API Route）
    │
    │ 内存中转发图片到 Remove.bg API
    ▼
Remove.bg API
    │
    │ 返回去背景后的图片二进制流
    ▼
后端服务
    │
    │ 将结果直接返回给浏览器（不写磁盘）
    ▼
用户浏览器（预览 + 下载）
```

### 3.2 技术选型

| 模块 | 技术 | 理由 |
|------|------|------|
| 框架 | Next.js 14（App Router） | SEO 友好、全栈、部署简单 |
| 样式 | Tailwind CSS | 快速开发，响应式 |
| API 层 | Next.js API Route | 内置，无需额外后端 |
| 图片处理 | 纯内存流，FormData 转发 | 无存储需求，简单直接 |
| 部署 | Vercel | 免费套餐，自动 CI/CD |
| 域名 | 购买含 "background remover" 的域名 | SEO 加分 |

### 3.3 Remove.bg API 接入

- **文档：** https://www.remove.bg/api
- **接口：** `POST https://api.remove.bg/v1.0/removebg`
- **认证：** Header `X-Api-Key: YOUR_API_KEY`
- **请求：** multipart/form-data，字段 `image_file`
- **返回：** PNG 二进制流（透明背景）
- **免费配额：** 50次/月（每次 credit），超出需付费

**内存处理示例（伪代码）：**
```javascript
// pages/api/remove-bg.js
export async function POST(req) {
  const formData = await req.formData();
  const file = formData.get('image');
  
  // 构建转发请求
  const removeBgForm = new FormData();
  removeBgForm.append('image_file', file);
  removeBgForm.append('size', 'auto');
  
  const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: { 'X-Api-Key': process.env.REMOVE_BG_API_KEY },
    body: removeBgForm,
  });
  
  // 直接将二进制流返回给用户，不写磁盘
  const imageBuffer = await response.arrayBuffer();
  return new Response(imageBuffer, {
    headers: { 'Content-Type': 'image/png' }
  });
}
```

### 3.4 文件限制

| 限制项 | 数值 |
|--------|------|
| 最大文件大小 | 10MB（Remove.bg 免费版限制） |
| 支持格式 | JPG、PNG、WEBP |
| 输出格式 | PNG（透明背景） |
| 并发处理 | 单用户单次，MVP 不限流 |

---

## 四、页面设计

### 4.1 页面结构（单页）

```
┌─────────────────────────────────────┐
│  LOGO    Image Background Remover   │
├─────────────────────────────────────┤
│                                     │
│   H1: Remove Image Background Free  │
│   副标题: Upload → Remove → Download │
│                                     │
│   ┌─────────────────────────────┐   │
│   │   拖拽上传区域               │   │
│   │   或点击选择图片             │   │
│   │   支持 JPG / PNG / WEBP     │   │
│   └─────────────────────────────┘   │
│                                     │
│   [处理中 Loading...]               │
│                                     │
│   ┌──────────┐  ┌──────────┐        │
│   │ 原图预览  │  │ 结果预览  │        │
│   └──────────┘  └──────────┘        │
│                                     │
│   [⬇ Download PNG]                  │
│                                     │
├─────────────────────────────────────┤
│  How it works / FAQ / Footer        │
└─────────────────────────────────────┘
```

### 4.2 关键 UI 细节
- 上传区支持拖拽，有悬停高亮效果
- 处理中显示 Loading 动画（骨架屏或 spinner）
- 结果预览区用棋盘格背景展示透明效果
- 下载按钮显眼，绿色 CTA 按钮
- 手机端自适应，上下布局

---

## 五、SEO 要求

| 要素 | 内容 |
|------|------|
| Title | Remove Image Background Free Online - Image Background Remover |
| Description | Remove background from any image instantly for free. No signup required. Powered by AI. Download transparent PNG in seconds. |
| H1 | Remove Image Background Free |
| URL | 域名含 background-remover（如 bgremoverfree.com） |
| 页面速度 | Core Web Vitals 达标（LCP < 2.5s） |
| Schema | WebApplication Schema markup |
| OG Tags | 社交分享优化 |

---

## 六、环境变量

```env
REMOVE_BG_API_KEY=your_remove_bg_api_key
```

---

## 七、MVP 上线检查清单

- [ ] Remove.bg API Key 申请完毕
- [ ] 域名购买并配置 DNS
- [ ] Vercel 部署，环境变量配置
- [ ] 文件大小限制校验（前端 + 后端双重）
- [ ] 错误处理：API 超额、网络错误、格式错误
- [ ] Google Analytics 埋点
- [ ] Google Search Console 提交 sitemap
- [ ] 页面加载速度测试（PageSpeed Insights）
- [ ] 手机端适配测试

---

## 八、后续迭代方向（二期）

1. **自定义背景替换** — 去背景后一键换成纯色 / 渐变 / 自定义图片背景
2. **批量处理** — 上传多张图片批量去背景（付费功能）
3. **高清下载** — 原图分辨率输出（付费功能）
4. **API 接口** — 对外提供 API，面向开发者收费
5. **Chrome 插件** — 右键图片直接去背景

---

## 九、成本估算（月）

| 项目 | 费用 |
|------|------|
| Vercel（免费套餐） | $0 |
| Remove.bg（50次免费） | $0（测试期） |
| Remove.bg（付费，999次） | $9/月 |
| 域名 | ~$10/年 |
| **合计启动成本** | **约 $10/月** |

---

*文档版本：MVP v1.0 | 随产品迭代持续更新*

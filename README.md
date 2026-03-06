# 小洋校园二手交易平台

一个基于 Next.js + Supabase 的校园二手物品交易平台。

## 功能特点

- 用户注册登录
- 商品发布浏览
- 分类筛选搜索
- 商品收藏
- 消息聊天
- 个人中心管理

## 技术栈

- **前端**: Next.js 16 + TypeScript + Tailwind CSS + Framer Motion
- **后端**: Supabase (PostgreSQL + Auth + Storage)
- **部署**: Vercel

## 本地部署教程

### 1. 克隆项目
```bash
git clone https://github.com/你的用户名/campus-trade.git
cd campus-trade
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置 Supabase

1. 访问 [supabase.com](https://supabase.com) 创建项目
2. 在 SQL Editor 中运行 `supabase-setup.sql` 创建数据库表
3. 在 Storage 中创建 `product-images` bucket 并添加权限策略
4. 获取 Project URL 和 anon key

### 4. 配置环境变量

创建 `.env.local` 文件：
```env
NEXT_PUBLIC_SUPABASE_URL=你的Supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase anon key
```

### 5. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000

## 部署到 Vercel

1. 推送代码到 GitHub
2. 在 Vercel 中导入项目
3. 添加环境变量
4. 部署完成

## 项目结构

```
src/
├── app/                 # Next.js App Router 页面
│   ├── page.tsx        # 首页
│   ├── login/          # 登录页
│   ├── register/       # 注册页
│   ├── products/       # 商品相关页面
│   ├── profile/       # 个人中心
│   └── messages/      # 消息中心
├── components/        # React 组件
└── lib/              # 工具函数
```

## License

MIT

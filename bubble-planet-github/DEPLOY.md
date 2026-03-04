# 泡泡星球无人洗车 - 部署指南

## 方式一：Railway 部署（推荐）

### 1. 注册 Railway 账号
访问 https://railway.app 并注册账号（支持 GitHub 登录）

### 2. 创建新项目
1. 点击 "New Project"
2. 选择 "Deploy from GitHub repo"
3. 授权 GitHub 并选择你的仓库

### 3. 配置环境变量
在项目设置中添加以下环境变量：
- `JWT_SECRET`: 任意随机字符串（用于用户认证）
- `ADMIN_JWT_SECRET`: 任意随机字符串（用于管理员认证）
- `PORT`: 3001

### 4. 部署
点击 "Deploy" 按钮，等待部署完成

### 5. 获取域名
部署完成后，Railway 会提供一个随机域名，例如：`https://bubble-planet-car-wash.up.railway.app`

---

## 方式二：Render 部署

### 1. 注册 Render 账号
访问 https://render.com 并注册账号

### 2. 创建 New Web Service
1. 点击 "New +" -> "Web Service"
2. 选择 GitHub 仓库
3. 配置：
   - **Name**: bubble-planet-car-wash
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.mjs`

### 3. 添加环境变量
在 Environment 中添加：
- `JWT_SECRET`: 任意随机字符串
- `ADMIN_JWT_SECRET`: 任意随机字符串

### 4. 部署
点击 "Create Web Service"，等待部署完成

---

## 方式三：Vercel 部署

### 1. 注册 Vercel 账号
访问 https://vercel.com 并注册账号

### 2. 安装 Vercel CLI
```bash
npm i -g vercel
```

### 3. 登录并部署
```bash
cd bubble-planet-deploy
vercel login
vercel --prod
```

---

## 方式四：Fly.io 部署

### 1. 注册 Fly.io 账号
访问 https://fly.io 并注册账号

### 2. 安装 Flyctl
```bash
curl -L https://fly.io/install.sh | sh
```

### 3. 登录并部署
```bash
cd bubble-planet-deploy
flyctl auth login
flyctl launch
flyctl deploy
```

---

## 演示账号

部署完成后，使用以下账号测试：

- **张三**: zhangsan / 123456
- **李四**: lisi / 123456
- **王五**: wangwu / 123456
- **管理员**: admin / 123456

---

## API 接口文档

### 用户认证
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册

### 用户信息
- `GET /api/user/profile` - 获取用户信息
- `PUT /api/user/profile` - 更新用户信息

### 门店
- `GET /api/stores` - 获取门店列表
- `GET /api/stores/:id/queue` - 获取门店实时队列

### 服务
- `GET /api/services` - 获取服务列表

### 订单
- `POST /api/orders` - 创建订单
- `GET /api/orders/my` - 获取我的订单
- `PUT /api/orders/:id/cancel` - 取消订单

### 管理员
- `POST /api/admin/login` - 管理员登录
- `GET /api/admin/orders` - 获取所有订单
- `PUT /api/admin/orders/:id/status` - 更新订单状态
- `GET /api/admin/queues` - 获取实时队列

---

## WebSocket 实时队列

连接 WebSocket 后发送：
```json
{"type": "subscribe", "storeId": "s1", "userId": "userId"}
```

接收实时队列更新：
```json
{
  "type": "queue-update",
  "storeId": "s1",
  "waitingCount": 2,
  "inProgressCount": 1,
  "waitingOrders": [...],
  "inProgressOrders": [...]
}
```

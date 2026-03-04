# 🚀 最简单的部署方式

## 方式一：Render（推荐，免费，稳定）

### 步骤 1：Fork 到 GitHub
1. 访问 https://github.com/new
2. 创建新仓库，名字随意，例如 `bubble-planet-car-wash`
3. 上传本文件夹中的所有文件

### 步骤 2：部署到 Render
1. 访问 https://dashboard.render.com
2. 点击 **"New +"** → **"Web Service"**
3. 选择你的 GitHub 仓库
4. 配置：
   - **Name**: `bubble-planet-car-wash`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.mjs`
5. 点击 **"Create Web Service"**
6. 等待部署完成（约 2-3 分钟）

### 步骤 3：获取域名
部署完成后，你会得到一个域名，例如：
`https://bubble-planet-car-wash.onrender.com`

---

## 方式二：Railway（免费，简单）

### 步骤 1：Fork 到 GitHub
同上

### 步骤 2：部署到 Railway
1. 访问 https://railway.app/new
2. 选择 **"Deploy from GitHub repo"**
3. 选择你的仓库
4. Railway 会自动部署

---

## 方式三：Fly.io（免费，需要信用卡）

### 步骤 1：安装 Flyctl
```bash
curl -L https://fly.io/install.sh | sh
```

### 步骤 2：登录并部署
```bash
flyctl auth login
cd bubble-planet-car-wash
flyctl launch
flyctl deploy
```

---

## 📱 演示账号

部署完成后，使用以下账号测试：

| 账号 | 用户名 | 密码 |
|------|--------|------|
| 张三 | zhangsan | 123456 |
| 李四 | lisi | 123456 |
| 王五 | wangwu | 123456 |
| 管理员 | admin | 123456 |

---

## ✨ 功能特性

- ✅ 多设备实时队列（不同手机/浏览器共享数据）
- ✅ WebSocket 实时更新
- ✅ 不同 SKU 不同服务时长（4/8/12分钟）
- ✅ 排队位置自动计算
- ✅ 预计等待时间实时更新
- ✅ 管理员后台可操作订单

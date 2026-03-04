# 🚀 快速部署（3分钟搞定）

## 方式一：Glitch（最简单，无需命令行）

### 步骤 1：打开 Glitch
访问 https://glitch.com

### 步骤 2：创建新项目
1. 点击右上角 "New Project"
2. 选择 "hello-express" 模板

### 步骤 3：上传代码
1. 点击左侧 "Tools" → "Import and Export"
2. 选择 "Import from GitHub"
3. 输入：`github.com/yourusername/bubble-planet-car-wash`

或者手动上传：
1. 点击 "Assets" 旁边的 "+" 号
2. 选择 "Upload File"
3. 上传 `bubble-planet-deploy` 文件夹中的所有文件

### 步骤 4：修改启动命令
1. 打开 `package.json`
2. 将 `start` 命令改为：`node server/index.mjs`

### 步骤 5：完成！
Glitch 会自动部署，你会得到一个域名，例如：
`https://bubble-planet-car-wash.glitch.me`

---

## 方式二：CodeSandbox（推荐）

### 步骤 1：打开 CodeSandbox
访问 https://codesandbox.io

### 步骤 2：导入项目
1. 点击 "Create Sandbox"
2. 选择 "Import Project"
3. 上传 ZIP 文件或连接 GitHub

### 步骤 3：配置容器
1. 点击左侧 "Container"
2. 设置端口为 3001

### 步骤 4：完成！
CodeSandbox 会自动部署

---

## 方式三：Render（最稳定）

### 步骤 1：Fork 到 GitHub
1. 访问 https://github.com/new
2. 创建新仓库
3. 上传代码

### 步骤 2：部署到 Render
1. 访问 https://dashboard.render.com
2. 点击 "New +" → "Web Service"
3. 选择 GitHub 仓库
4. 配置：
   - **Name**: bubble-planet-car-wash
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.mjs`
5. 点击 "Create Web Service"

### 步骤 3：完成！
Render 会自动部署，你会得到一个域名

---

## 🎉 部署完成！

访问你的域名，使用以下账号测试：

- **张三**: zhangsan / 123456
- **李四**: lisi / 123456
- **管理员**: admin / 123456

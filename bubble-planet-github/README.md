# 🚗 泡泡星球无人洗车

一个支持实时队列的无人洗车门店小程序。

## 🚀 一键部署

### Render（推荐）

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/yourusername/bubble-planet-car-wash)

点击上方按钮，按照提示完成部署。

### Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/placeholder)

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
- ✅ 不同 SKU 不同服务时长
- ✅ 排队位置自动计算
- ✅ 预计等待时间实时更新
- ✅ 管理员后台可操作订单

---

## 🛠️ 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Node.js + Express
- **数据库**: JSON 文件存储
- **实时通信**: WebSocket

---

## 📁 项目结构

```
├── dist/           # 前端构建文件
├── server/         # 后端服务器
│   ├── index.mjs   # 主入口
│   ├── db.mjs      # 数据库逻辑
│   └── database.json # 数据文件
├── package.json    # 依赖配置
└── render.yaml     # Render 部署配置
```

---

## 🔧 本地开发

```bash
# 安装依赖
npm install

# 启动后端服务器
npm start

# 访问 http://localhost:3001
```

---

## 📄 许可证

MIT

import express from 'express';
import cors from 'cors';
import path from 'path';
import jwt from 'jsonwebtoken';
import { WebSocketServer } from 'ws';
import http from 'http';
import { fileURLToPath } from 'url';

import { userDB, orderDB, storeDB, serviceDB, adminDB } from './db.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'bubble-planet-secret-key-2024';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'bubble-planet-admin-secret-key-2024';

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

// WebSocket 连接管理
const clients = new Map();
const adminClients = new Set();

wss.on('connection', (ws, req) => {
  console.log('New WebSocket connection');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'subscribe') {
        // 订阅门店实时队列
        if (data.storeId) {
          clients.set(ws, { storeId: data.storeId, userId: data.userId });
          // 立即发送当前队列信息
          sendQueueUpdate(data.storeId);
        }
      } else if (data.type === 'admin-subscribe') {
        // 管理员订阅所有门店
        adminClients.add(ws);
        sendAllQueuesUpdate();
      }
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });
  
  ws.on('close', () => {
    clients.delete(ws);
    adminClients.delete(ws);
  });
});

// 发送门店队列更新
function sendQueueUpdate(storeId) {
  const queueInfo = orderDB.getQueueInfo(storeId);
  const message = JSON.stringify({
    type: 'queue-update',
    storeId,
    ...queueInfo
  });
  
  clients.forEach((clientInfo, ws) => {
    if (clientInfo.storeId === storeId && ws.readyState === 1) {
      ws.send(message);
    }
  });
  
  // 同时通知管理员
  adminClients.forEach(ws => {
    if (ws.readyState === 1) {
      ws.send(message);
    }
  });
}

// 发送所有门店队列更新
function sendAllQueuesUpdate() {
  const stores = storeDB.getAll();
  stores.forEach(store => {
    sendQueueUpdate(store.id);
  });
}

// 用户认证中间件
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: '登录已过期' });
  }
}

// 管理员认证中间件
function adminAuthMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }
  
  try {
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
    req.adminId = decoded.adminId;
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: '登录已过期' });
  }
}

// ============ 用户相关 API ============

// 用户注册
app.post('/api/auth/register', (req, res) => {
  const { username, password, nickname } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '账号和密码不能为空' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ code: 400, message: '密码长度不能少于6位' });
  }
  
  // 检查用户名是否已存在
  const existingUser = userDB.findByUsername(username);
  if (existingUser) {
    return res.status(400).json({ code: 400, message: '该账号已被注册' });
  }
  
  // 创建新用户
  const user = userDB.create({
    username,
    password,
    nickname: nickname || username,
    phone: ''
  });
  
  const token = jwt.sign(
    { userId: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  res.json({
    code: 200,
    message: '注册成功',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        phone: user.phone,
        role: user.role,
        memberLevel: user.memberLevel,
        totalWashes: user.totalWashes,
        points: user.points
      }
    }
  });
});

// 用户登录（账号密码）
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '账号和密码不能为空' });
  }
  
  // 验证账号密码
  const user = userDB.verifyPassword(username, password);
  if (!user) {
    return res.status(401).json({ code: 401, message: '账号或密码错误' });
  }
  
  const token = jwt.sign(
    { userId: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  res.json({
    code: 200,
    message: '登录成功',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        phone: user.phone,
        role: user.role,
        memberLevel: user.memberLevel,
        totalWashes: user.totalWashes,
        points: user.points
      }
    }
  });
});

// 获取当前用户信息
app.get('/api/user/profile', authMiddleware, (req, res) => {
  const user = userDB.findById(req.userId);
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  res.json({
    code: 200,
    data: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
      memberLevel: user.memberLevel,
      totalWashes: user.totalWashes,
      points: user.points
    }
  });
});

// 更新用户资料
app.put('/api/user/profile', authMiddleware, (req, res) => {
  const { nickname, avatar } = req.body;
  const user = userDB.update(req.userId, { nickname, avatar });
  
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  res.json({
    code: 200,
    message: '更新成功',
    data: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar
    }
  });
});

// ============ 门店相关 API ============

// 获取所有门店
app.get('/api/stores', (req, res) => {
  const stores = storeDB.getAll();
  res.json({ code: 200, data: stores });
});

// 获取门店详情
app.get('/api/stores/:id', (req, res) => {
  const store = storeDB.findById(req.params.id);
  if (!store) {
    return res.status(404).json({ code: 404, message: '门店不存在' });
  }
  res.json({ code: 200, data: store });
});

// 获取门店实时队列
app.get('/api/stores/:id/queue', (req, res) => {
  const queueInfo = orderDB.getQueueInfo(req.params.id);
  res.json({ code: 200, data: queueInfo });
});

// ============ 服务相关 API ============

// 获取所有服务
app.get('/api/services', (req, res) => {
  const services = serviceDB.getAll();
  res.json({ code: 200, data: services });
});

// ============ 订单相关 API ============

// 创建订单
app.post('/api/orders', authMiddleware, (req, res) => {
  const { storeId, serviceId, orderType, reservationDate, reservationTime } = req.body;
  
  if (!storeId || !serviceId || !orderType) {
    return res.status(400).json({ code: 400, message: '参数不完整' });
  }
  
  const store = storeDB.findById(storeId);
  const service = serviceDB.findById(serviceId);
  
  if (!store) {
    return res.status(404).json({ code: 404, message: '门店不存在' });
  }
  if (!service) {
    return res.status(404).json({ code: 404, message: '服务不存在' });
  }
  if (!store.isOpen) {
    return res.status(400).json({ code: 400, message: '门店已休息' });
  }
  
  const order = orderDB.create({
    userId: req.userId,
    storeId,
    storeName: store.name,
    serviceId,
    serviceName: service.name,
    servicePrice: service.price,
    orderType,
    reservationDate,
    reservationTime
  });
  
  // 发送队列更新
  sendQueueUpdate(storeId);
  
  res.json({
    code: 200,
    message: '下单成功',
    data: order
  });
});

// 获取我的订单列表
app.get('/api/orders/my', authMiddleware, (req, res) => {
  const orders = orderDB.findByUserId(req.userId);
  res.json({ code: 200, data: orders });
});

// 获取订单详情
app.get('/api/orders/:id', authMiddleware, (req, res) => {
  const order = orderDB.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ code: 404, message: '订单不存在' });
  }
  if (order.userId !== req.userId && req.user.role !== 'admin') {
    return res.status(403).json({ code: 403, message: '无权查看' });
  }
  res.json({ code: 200, data: order });
});

// 取消订单
app.put('/api/orders/:id/cancel', authMiddleware, (req, res) => {
  const order = orderDB.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ code: 404, message: '订单不存在' });
  }
  if (order.userId !== req.userId) {
    return res.status(403).json({ code: 403, message: '无权操作' });
  }
  if (order.status !== 'waiting') {
    return res.status(400).json({ code: 400, message: '当前状态不能取消' });
  }
  
  const updatedOrder = orderDB.updateStatus(req.params.id, 'cancelled');
  sendQueueUpdate(order.storeId);
  
  res.json({ code: 200, message: '取消成功', data: updatedOrder });
});

// ============ 管理员相关 API ============

// 管理员登录
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  const admin = adminDB.verifyPassword(username, password);
  if (!admin) {
    return res.status(401).json({ code: 401, message: '账号或密码错误' });
  }
  
  const token = jwt.sign(
    { adminId: admin.id, username: admin.username, name: admin.name },
    ADMIN_JWT_SECRET,
    { expiresIn: '1d' }
  );
  
  res.json({
    code: 200,
    message: '登录成功',
    data: {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name
      }
    }
  });
});

// 获取管理员信息
app.get('/api/admin/profile', adminAuthMiddleware, (req, res) => {
  res.json({
    code: 200,
    data: req.admin
  });
});

// 获取所有订单（管理员）
app.get('/api/admin/orders', adminAuthMiddleware, (req, res) => {
  const orders = orderDB.getAll();
  res.json({ code: 200, data: orders });
});

// 更新订单状态（管理员）
app.put('/api/admin/orders/:id/status', adminAuthMiddleware, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['waiting', 'in-progress', 'completed', 'cancelled'];
  
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ code: 400, message: '无效的状态' });
  }
  
  const order = orderDB.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ code: 404, message: '订单不存在' });
  }
  
  const updatedOrder = orderDB.updateStatus(req.params.id, status);
  sendQueueUpdate(order.storeId);
  
  res.json({ code: 200, message: '状态更新成功', data: updatedOrder });
});

// 获取所有用户（管理员）
app.get('/api/admin/users', adminAuthMiddleware, (req, res) => {
  const users = userDB.getAll();
  res.json({ code: 200, data: users });
});

// 获取统计数据（管理员）
app.get('/api/admin/stats', adminAuthMiddleware, (req, res) => {
  const orders = orderDB.getAll();
  const users = userDB.getAll();
  
  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.servicePrice, 0);
  
  res.json({
    code: 200,
    data: {
      totalRevenue,
      orderStats: {
        waiting: orders.filter(o => o.status === 'waiting').length,
        inProgress: orders.filter(o => o.status === 'in-progress').length,
        completed: completedOrders.length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
        total: orders.length
      },
      userStats: {
        total: users.length,
        newToday: users.filter(u => {
          const created = new Date(u.createdAt);
          const today = new Date();
          return created.toDateString() === today.toDateString();
        }).length
      }
    }
  });
});

// 获取所有门店队列（管理员）
app.get('/api/admin/queues', adminAuthMiddleware, (req, res) => {
  const stores = storeDB.getAll();
  const users = userDB.getAll();
  
  const queues = stores.map(store => {
    const queueInfo = orderDB.getQueueInfo(store.id);
    return {
      ...store,
      ...queueInfo,
      waitingOrders: queueInfo.waitingOrders.map(o => ({
        ...o,
        userNickname: users.find(u => u.id === o.userId)?.nickname || '未知用户',
      })),
      inProgressOrders: queueInfo.inProgressOrders.map(o => ({
        ...o,
        userNickname: users.find(u => u.id === o.userId)?.nickname || '未知用户',
      })),
    };
  });
  
  res.json({ code: 200, data: queues });
});

// ============ 前端路由 ============

// 所有路由返回 index.html（支持前端路由）
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ code: 404, message: 'API 不存在' });
  }
  if (req.path.startsWith('/ws')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 User app: http://localhost:${PORT}`);
  console.log(`🔧 Admin panel: http://localhost:${PORT}`);
});

export { app, server, wss };

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, 'database.json');

// 初始化数据库
function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [
        // 预设演示用户
        { 
          id: 'user1', 
          username: 'zhangsan', 
          password: '123456', 
          nickname: '张三',
          phone: '13800138000',
          role: 'user',
          memberLevel: 'gold',
          totalWashes: 28,
          points: 1560,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        { 
          id: 'user2', 
          username: 'lisi', 
          password: '123456', 
          nickname: '李四',
          phone: '13900139000',
          role: 'user',
          memberLevel: 'silver',
          totalWashes: 12,
          points: 680,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        { 
          id: 'user3', 
          username: 'wangwu', 
          password: '123456', 
          nickname: '王五',
          phone: '13700137000',
          role: 'user',
          memberLevel: 'normal',
          totalWashes: 5,
          points: 250,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      orders: [],
      stores: [
        { id: 's1', name: '泡泡星球科兴科学园店', address: '科兴科学园负二层-A4区', queueCount: 0, isOpen: true, openTime: '00:00', closeTime: '24:00' }
      ],
      services: [
        { id: 'w1', name: '快速冲冲', subtitle: '全车大面积污渍闪电去除', price: 4000, duration: 4, features: ['清除全车表层大面积脏污', '轮毂清洗', '全车重点区域仿形风干'] },
        { id: 'w2', name: '认真洗洗', subtitle: '顽固污渍克星', price: 6000, duration: 8, features: ['清除全车表层大面积脏污及树胶鸟粪虫尸等顽固污渍', '轮毂清洗', '全车极致干燥无残水'] },
        { id: 'w3', name: '亮亮洗洗', subtitle: '全车闪亮如新', price: 8000, duration: 12, features: ['同认真洗洗全部功能', '漆面增亮 Pro', '全车极致干燥无残水'] }
      ],
      admins: [
        { id: 'admin1', username: 'admin', password: '123456', name: '系统管理员' }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

// 读取数据库
function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

// 写入数据库
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// 用户相关操作
const userDB = {
  // 创建用户（注册）
  create(user) {
    const db = readDB();
    const newUser = {
      id: uuidv4(),
      ...user,
      role: 'user',
      memberLevel: 'normal',
      totalWashes: 0,
      points: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.users.push(newUser);
    writeDB(db);
    return newUser;
  },

  // 根据用户名查找用户
  findByUsername(username) {
    const db = readDB();
    return db.users.find(u => u.username === username);
  },

  // 验证用户密码（登录）
  verifyPassword(username, password) {
    const user = this.findByUsername(username);
    return user && user.password === password ? user : null;
  },

  // 根据ID查找用户
  findById(id) {
    const db = readDB();
    return db.users.find(u => u.id === id);
  },

  // 更新用户
  update(id, updates) {
    const db = readDB();
    const index = db.users.findIndex(u => u.id === id);
    if (index !== -1) {
      db.users[index] = { ...db.users[index], ...updates, updatedAt: new Date().toISOString() };
      writeDB(db);
      return db.users[index];
    }
    return null;
  },

  // 获取所有用户
  getAll() {
    const db = readDB();
    return db.users;
  }
};

// 订单相关操作
const orderDB = {
  // 创建订单
  create(order) {
    const db = readDB();
    const store = db.stores.find(s => s.id === order.storeId);
    const service = db.services.find(s => s.id === order.serviceId);
    
    // 生成票号
    const ticketNumber = generateTicketNumber();
    
    // 计算排队位置
    const waitingOrders = db.orders.filter(o => 
      o.storeId === order.storeId && 
      (o.status === 'waiting' || o.status === 'in-progress')
    );
    const queuePosition = waitingOrders.length + 1;
    
    // 计算预计等待时间
    const estimatedWait = waitingOrders.reduce((sum, o) => {
      const s = db.services.find(svc => svc.id === o.serviceId);
      return sum + (s ? s.duration : 0);
    }, 0);

    const newOrder = {
      id: uuidv4(),
      ...order,
      ticketNumber,
      status: 'waiting',
      queuePosition,
      estimatedWait,
      serviceDuration: service ? service.duration : 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.orders.push(newOrder);
    
    // 更新门店排队数
    if (store) {
      store.queueCount = waitingOrders.length + 1;
    }
    
    writeDB(db);
    return newOrder;
  },

  // 根据ID查找订单
  findById(id) {
    const db = readDB();
    return db.orders.find(o => o.id === id);
  },

  // 根据用户ID获取订单列表
  findByUserId(userId) {
    const db = readDB();
    return db.orders
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // 获取门店的订单列表
  findByStoreId(storeId) {
    const db = readDB();
    return db.orders
      .filter(o => o.storeId === storeId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  // 获取所有订单
  getAll() {
    const db = readDB();
    return db.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // 更新订单状态
  updateStatus(id, status) {
    const db = readDB();
    const index = db.orders.findIndex(o => o.id === id);
    if (index !== -1) {
      const order = db.orders[index];
      order.status = status;
      order.updatedAt = new Date().toISOString();
      
      if (status === 'completed') {
        order.completedAt = new Date().toISOString();
        // 增加用户洗车次数
        const user = db.users.find(u => u.id === order.userId);
        if (user) {
          user.totalWashes += 1;
          user.points += Math.floor(order.servicePrice / 100);
        }
      } else if (status === 'cancelled') {
        order.cancelledAt = new Date().toISOString();
      } else if (status === 'in-progress') {
        order.startedAt = new Date().toISOString();
      }
      
      // 重新计算排队位置
      if (status === 'in-progress' || status === 'completed' || status === 'cancelled') {
        this.recalculateQueuePositions(order.storeId);
      }
      
      writeDB(db);
      return order;
    }
    return null;
  },

  // 重新计算排队位置
  recalculateQueuePositions(storeId) {
    const db = readDB();
    const waitingOrders = db.orders.filter(o => 
      o.storeId === storeId && o.status === 'waiting'
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    waitingOrders.forEach((order, index) => {
      order.queuePosition = index + 1;
      const service = db.services.find(s => s.id === order.serviceId);
      order.estimatedWait = waitingOrders.slice(0, index).reduce((sum, o) => {
        const s = db.services.find(svc => svc.id === o.serviceId);
        return sum + (s ? s.duration : 0);
      }, 0);
    });
    
    // 更新门店排队数
    const store = db.stores.find(s => s.id === storeId);
    if (store) {
      const activeOrders = db.orders.filter(o => 
        o.storeId === storeId && 
        (o.status === 'waiting' || o.status === 'in-progress')
      );
      store.queueCount = activeOrders.length;
    }
    
    writeDB(db);
  },

  // 获取实时排队信息
  getQueueInfo(storeId) {
    const db = readDB();
    
    // 获取服务中的订单
    const inProgressOrders = db.orders.filter(o => 
      o.storeId === storeId && o.status === 'in-progress'
    );
    
    // 获取等待中的订单
    const waitingOrders = db.orders.filter(o => 
      o.storeId === storeId && o.status === 'waiting'
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    // 计算服务中订单的剩余时间
    let currentWaitMinutes = 0;
    inProgressOrders.forEach(order => {
      const startTime = new Date(order.startedAt || order.createdAt).getTime();
      const elapsedMinutes = Math.floor((Date.now() - startTime) / 60000);
      const remainingMinutes = Math.max(0, order.serviceDuration - elapsedMinutes);
      currentWaitMinutes += remainingMinutes;
    });
    
    // 重新计算每个等待订单的预计等待时间
    waitingOrders.forEach((order, index) => {
      order.queuePosition = index + 1;
      order.estimatedWait = currentWaitMinutes;
      order.estimatedStartTime = new Date(Date.now() + currentWaitMinutes * 60000).toISOString();
      currentWaitMinutes += order.serviceDuration;
    });
    
    writeDB(db);

    return {
      waitingCount: waitingOrders.length,
      inProgressCount: inProgressOrders.length,
      waitingOrders: waitingOrders.map(o => ({
        id: o.id,
        ticketNumber: o.ticketNumber,
        queuePosition: o.queuePosition,
        estimatedWait: o.estimatedWait,
        serviceName: o.serviceName,
        userId: o.userId,
        serviceDuration: o.serviceDuration,
      })),
      inProgressOrders: inProgressOrders.map(o => ({
        id: o.id,
        ticketNumber: o.ticketNumber,
        serviceName: o.serviceName,
        userId: o.userId,
        serviceDuration: o.serviceDuration,
        startedAt: o.startedAt,
      })),
    };
  }
};

// 门店相关操作
const storeDB = {
  getAll() {
    const db = readDB();
    return db.stores;
  },
  
  findById(id) {
    const db = readDB();
    return db.stores.find(s => s.id === id);
  },
  
  updateQueueCount(storeId, count) {
    const db = readDB();
    const store = db.stores.find(s => s.id === storeId);
    if (store) {
      store.queueCount = count;
      writeDB(db);
    }
    return store;
  }
};

// 服务相关操作
const serviceDB = {
  getAll() {
    const db = readDB();
    return db.services;
  },
  
  findById(id) {
    const db = readDB();
    return db.services.find(s => s.id === id);
  }
};

// 管理员相关操作
const adminDB = {
  findByUsername(username) {
    const db = readDB();
    return db.admins.find(a => a.username === username);
  },
  
  verifyPassword(username, password) {
    const admin = this.findByUsername(username);
    return admin && admin.password === password ? admin : null;
  }
};

// 生成票号
function generateTicketNumber() {
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const number = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${letter}${number}`;
}

// 初始化数据库
const db = initDB();

export {
  userDB,
  orderDB,
  storeDB,
  serviceDB,
  adminDB,
  readDB,
  writeDB
};

/* mock-server.js - 一个纯净的 Node.js 后端 */
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8088; // 后端运行在 8088 端口

// 1. 中间件配置
app.use(cors()); // 允许跨域
app.use(bodyParser.json()); // 解析前端发的 JSON 数据

// 2. 数据库工具函数 (读写 db.json)
const DB_FILE = path.join(__dirname, "db.json");

// 初始化数据库文件（如果不存在）
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
}

const readDb = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
const writeDb = (data) =>
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// ==========================================
// 用户相关接口
// ==========================================

// 注册接口
app.post("/user/register", (req, res) => {
  console.log("📝 [注册请求]", req.body);
  const { id, password } = req.body;

  // 参数非空检查
  if (!id || !password) {
    return res.json({ code: 400, msg: "账号或密码不能为空", data: null });
  }

  // 查重
  const db = readDb();
  const exists = db.users.find((u) => String(u.id) === String(id));

  if (exists) {
    return res.json({
      code: 400,
      msg: "该手机号已被注册",
      data: null,
    });
  }

  // 写入新用户
  const newUser = {
    id,
    password,
    name: `用户_${id.slice(-4)}`,
    token: `mock-token-${Date.now()}`,
    avatar: "https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg",
    region: "未知",
    birthday: "",
    height: 170,
  };

  db.users.push(newUser);
  writeDb(db);

  res.json({
    code: 200,
    msg: "注册成功",
    data: null, // 注册成功通常不需要返回数据，或者返回用户信息
  });
});

// 登录接口
app.post("/user/login", (req, res) => {
  console.log("🚀 [登录请求]", req.body);
  const { id, password } = req.body;

  const db = readDb();
  const user = db.users.find((u) => u.id === id && u.password === password);

  if (user) {
    // 登录时把所有信息都返给前端
    const { password, ...userInfo } = user; // 密码不返回
    res.json({ code: 200, msg: "登录成功", data: userInfo });
  } else {
    res.json({ code: 400, msg: "账号或密码错误" });
  }
});

// 获取用户信息（专门的查询接口，不会修改数据）
app.get("/user/info", (req, res) => {
  const { id } = req.query;
  if (!id) return res.json({ code: 400, msg: "缺少 id 参数" });

  const db = readDb();
  const user = db.users.find((u) => String(u.id) === String(id));
  if (!user) return res.json({ code: 400, msg: "用户不存在" });

  const { password, ...userInfo } = user;
  res.json({ code: 200, msg: "查询成功", data: userInfo });
});

// 更新用户静态信息
app.post("/user/update", (req, res) => {
  console.log("📝 [更新请求]", req.body);
  // 这里的 token 校验简化处理，实际要从 headers 里拿
  const { id, region, birthday, name, avatar, gender, height } = req.body;
  const db = readDb();
  const userIndex = db.users.findIndex((u) => String(u.id) === String(id));

  if (userIndex === -1) return res.json({ code: 400, msg: "用户不存在" });

  // 更新字段
  const user = db.users[userIndex];
  if (region !== undefined) user.region = region;
  if (birthday !== undefined) user.birthday = birthday;
  if (name !== undefined) user.name = name;
  if (avatar !== undefined) user.avatar = avatar;
  if (gender !== undefined) user.gender = gender;
  if (height !== undefined) user.height = height;

  writeDb(db);
  // 把更新后的数据返回
  const { password, ...userInfo } = user;
  res.json({ code: 200, msg: "更新成功", data: userInfo });
});

// ==========================================
// 健康相关接口
// ==========================================

// 记录今天的健康数据 (体重、睡眠、运动)
app.post("/health/record", (req, res) => {
  // date 格式推荐: "YYYY-MM-DD"
  const { userId, date, weight, bodyFat, sleepTime, sports } = req.body;

  if (!userId || !date) return res.json({ code: 400, msg: "缺少必要参数" });

  const db = readDb();

  // 查找这个人、这一天有没有记录过
  let logIndex = db.health_logs.findIndex(
    (log) => String(log.userId) === String(userId) && log.date === date,
  );

  if (logIndex > -1) {
    // 如果有，就更新 (合并数据)
    const oldLog = db.health_logs[logIndex];
    db.health_logs[logIndex] = { ...oldLog, ...req.body };
  } else {
    // 如果没有，就新增一条
    // sports 需要默认结构
    const newLog = {
      userId: String(userId),
      date,
      weight: Number(weight) || 0,
      bodyFat: Number(bodyFat) || 0,
      sleepTime: Number(sleepTime) || 0,
      sports: sports || { running: 0, swimming: 0, ball: 0 },
    };
    db.health_logs.push(newLog);
  }

  writeDb(db);
  res.json({ code: 200, msg: "记录成功" });
});

// 获取某天的健康数据
app.get("/health/record", (req, res) => {
  const { userId, date } = req.query;
  const db = readDb();
  let log = db.health_logs.find(
    (l) => String(l.userId) === String(userId) && l.date === date,
  );

  // 面试小技巧/体验优化：如果没查到当天的，但用户以前有记录
  // 我们可以把该用户【最新】的数据拿出来（继承体重等基础数据，但清空运动量）
  // 为了方便演示，如果是测试账号(13800138000)可以直接全量返回作为今天的假数据
  if (!log) {
    const userLogs = db.health_logs.filter(
      (l) => String(l.userId) === String(userId),
    );
    if (userLogs.length > 0) {
      // 降序找最新
      userLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
      const latestLog = userLogs[0];

      if (String(userId) === "13800138000") {
        // 演示大号：强行当做今天的数据返回
        log = { ...latestLog, date, weightDate: latestLog.date };
      } else {
        // 普通账号：继承体重数据，运动数据归零
        log = {
          userId: userId,
          date: date,
          weight: latestLog.weight,
          weightDate: latestLog.date,
          bodyFat: latestLog.bodyFat,
          sleepTime: 0,
          sports: { running: 0, swimming: 0, ball: 0 },
        };
      }
    }
  } else {
    // 正常查到了今天的数据
    log.weightDate = log.date;
  }

  res.json({ code: 200, data: log || null }); // 没查到就返个 null，前端自己处理
});

// 录入运动记录（更新指定日期的 sports 对应字段）
app.post("/health/exercise", (req, res) => {
  console.log("🏃 [运动录入]", req.body);
  const { userId, date, type, duration } = req.body;

  if (!userId || !date || !type || duration === undefined) {
    return res.json({ code: 400, msg: "缺少必要参数" });
  }

  const db = readDb();

  // 找到或创建当天的健康记录
  let logIndex = db.health_logs.findIndex(
    (log) => String(log.userId) === String(userId) && log.date === date,
  );

  if (logIndex === -1) {
    // 当天还没有记录，创建一条新的
    // 尝试继承最近的体重数据
    const userLogs = db.health_logs.filter(
      (l) => String(l.userId) === String(userId),
    );
    let inheritWeight = 0;
    let inheritBodyFat = 0;
    if (userLogs.length > 0) {
      userLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
      inheritWeight = userLogs[0].weight || 0;
      inheritBodyFat = userLogs[0].bodyFat || 0;
    }

    const newLog = {
      userId: String(userId),
      date,
      weight: inheritWeight,
      bodyFat: inheritBodyFat,
      sleepTime: 0,
      sports: { running: 0, swimming: 0, ball: 0 },
    };
    db.health_logs.push(newLog);
    logIndex = db.health_logs.length - 1;
  }

  // 更新对应运动类型的时长（累加）
  const log = db.health_logs[logIndex];
  if (!log.sports) {
    log.sports = { running: 0, swimming: 0, ball: 0 };
  }

  // type 是 "running" | "swimming" | "ball"
  if (log.sports[type] !== undefined) {
    log.sports[type] += Number(duration);
  }

  writeDb(db);
  res.json({ code: 200, msg: "运动记录成功", data: log });
});

// 获取最近 7 天有运动数据的记录（柱形图用）
app.get("/health/weekly", (req, res) => {
  const { userId, endDate } = req.query;

  if (!userId || !endDate) {
    return res.json({ code: 400, msg: "缺少必要参数" });
  }

  const db = readDb();

  // 找到该用户所有 date <= endDate 的记录
  const userLogs = db.health_logs
    .filter((l) => String(l.userId) === String(userId) && l.date <= endDate)
    .sort((a, b) => new Date(b.date) - new Date(a.date)) // 降序
    .slice(0, 7) // 取最近 7 条
    .reverse(); // 升序排列（从旧到新）

  res.json({ code: 200, data: userLogs });
});

// ==========================================
// 资讯相关接口
// ==========================================

// 获取推荐文章（轮播图区域使用）
app.get("/articles/recommend", (req, res) => {
  const count = parseInt(req.query.count) || 3;
  const db = readDb();
  const recommended = db.articles.filter((a) => a.isRecommend).slice(0, count);
  res.json({ code: 200, data: recommended });
});

// 分页获取文章列表
app.get("/articles/list", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 5;
  const db = readDb();

  const start = (page - 1) * size;
  const end = start + size;
  const pagedArticles = db.articles.slice(start, end);

  res.json({ code: 200, data: pagedArticles });
});

// 获取单篇文章详情
app.get("/articles/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const db = readDb();
  const article = db.articles.find((a) => a.id === id);

  if (article) {
    res.json({ code: 200, data: article });
  } else {
    res.json({ code: 404, msg: "文章不存在" });
  }
});

// ==========================================
// 商城相关接口
// ==========================================

// 获取商品列表（支持关键词搜索）
app.get("/products/list", (req, res) => {
  const keyword = req.query.keyword || "";
  const db = readDb();

  let products = db.products;
  if (keyword) {
    const kw = keyword.toLowerCase();
    products = products.filter(
      (p) =>
        p.title.toLowerCase().includes(kw) || p.desc.toLowerCase().includes(kw),
    );
  }

  res.json({ code: 200, data: products });
});

// 启动服务
app.listen(PORT, () => {
  console.log("---------------------------------------");
  console.log(`✅ 本地后端服务已启动: http://localhost:${PORT}`);
  console.log("---------------------------------------");
});

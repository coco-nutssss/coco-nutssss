const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3006;
const ROOT = path.join(__dirname, '..');

const API_BASE = 'https://api2025.svstiming.cn';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJnYW1lSWQiOiIxNzk4IiwiYmFzZVVybCI6bnVsbCwiZ2FtZU5hbWUiOiLmr5TotZsxNzk4IiwidHlwZSI6ImV4dGVybmFsX3NvdXJjZSIsImlhdCI6MTc5NjM1MjEwNywiZXhwIjoxNzk4MDgwMTA3fQ.KzmCtqMnEaGdMdQTW6mdQrlTLP9C2whmAq5bLshksaI';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

// ① 路由表：本地前缀 → 官方路径。以后加接口只加一行
const API_ROUTES = {
  '/api/events': '/events',
  '/api/results/all': '/results/all',
  '/api/results/single/base': '/results/single/base',
  '/api/athlete-detail': '/athlete-detail',
};

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  // ② 匹配前缀，优先匹配更长的（防止 /api/results 吃掉 /api/results/all）
  const matched = Object.keys(API_ROUTES)
    .sort((a, b) => b.length - a.length)
    .find(prefix => req.url.startsWith(prefix));

  if (matched) {
    try {
      // ③ 把 ?game_id=...&id=... 原样带过去
      const query = req.url.slice(matched.length);   // "?game_id=1139&id=4418"
      const upstreamUrl = API_BASE + API_ROUTES[matched] + query;

      const response = await fetch(upstreamUrl, {
        headers: { 'Authorization': 'Bearer ' + TOKEN }
      });
      const text = await response.text();

      // ④ 透传官方状态码：400/404 也能在前端看到真实原因
      res.statusCode = response.status;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(text);
    } catch (err) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: '请求官方接口失败', detail: String(err) }));
    }
    return;
  }

  // 静态文件托管
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) {
    res.statusCode = 403; return res.end('Forbidden');
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.statusCode = 404; return res.end('404 Not Found: ' + urlPath);
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`✅ 代理服务器已启动: http://localhost:${PORT}`);
});
// Service Worker - 开发环境简化版
// 仅用于演示离线回退功能，不干扰 Vite 开发服务器

const CACHE_NAME = "dev-offline-demo-v1.0";
const OFFLINE_URL = "/offline.html";

// 安装事件 - 只缓存离线页面
self.addEventListener("install", (event) => {
  console.log("[Dev SW] 开发环境 Service Worker 安装中...");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[Dev SW] 缓存离线页面");
        return cache.add(OFFLINE_URL);
      })
      .catch(() => {
        // 忽略缓存失败，继续安装
        console.log("[Dev SW] 离线页面缓存失败，但继续运行");
      })
  );
  self.skipWaiting();
});

// 激活事件
self.addEventListener("activate", (event) => {
  console.log("[Dev SW] 开发环境 Service Worker 激活中...");
  event.waitUntil(self.clients.claim());
});

// 网络请求拦截 - 极简版本
self.addEventListener("fetch", (event) => {
  // 只处理导航请求（HTML文档）
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => {
        console.log("[Dev SW] 网络失败，显示离线页面");
        // 网络失败时返回离线页面或基本响应
        return caches.match(OFFLINE_URL).then((response) => {
          if (response) {
            return response;
          }
          // 备用离线响应
          return new Response(
            `<!DOCTYPE html>
              <html>
                <head>
                  <title>开发环境 - 离线页面</title>
                  <style>
                    body { 
                      font-family: Arial, sans-serif; 
                      text-align: center; 
                      padding: 50px;
                      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                      color: white;
                      margin: 0;
                      height: 100vh;
                      display: flex;
                      flex-direction: column;
                      justify-content: center;
                    }
                    h1 { font-size: 2em; margin-bottom: 20px; }
                    p { font-size: 1.2em; line-height: 1.6; margin-bottom: 15px; }
                    .warning { 
                      background: rgba(255,255,255,0.1); 
                      padding: 15px; 
                      border-radius: 8px; 
                      margin: 20px 0;
                    }
                  </style>
                </head>
                <body>
                  <div>
                    <h1>🚧 开发环境 - 离线状态</h1>
                    <p>您当前处于离线状态</p>
                    <div class="warning">
                      <p><strong>开发环境限制：</strong></p>
                      <p>• Vite 热更新需要网络连接</p>
                      <p>• 模块文件无法预先缓存</p>
                      <p>• 推荐在生产环境测试完整功能</p>
                    </div>
                    <p>请恢复网络连接或切换到生产环境测试</p>
                  </div>
                </body>
              </html>`,
            { headers: { "Content-Type": "text/html" } }
          );
        });
      })
    );
  }
  // 其他请求不拦截，让 Vite 自由处理
});

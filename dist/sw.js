// Service Worker - 现代离线存储解决方案
const CACHE_NAME = "html5-offline-demo-v1.3";
const urlsToCache = ["/", "/index.html", "/offline.html", "/vite.svg"];

// 安装事件 - 缓存基础资源
self.addEventListener("install", (event) => {
  console.log("Service Worker 安装中...");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("开始缓存基础资源");
        return cache.addAll(urlsToCache);
      })
      .catch((err) => {
        console.log("缓存失败：", err);
        // 即使缓存失败也继续安装
        return Promise.resolve();
      })
  );
  // 立即激活新的Service Worker
  self.skipWaiting();
});

// 激活事件 - 清理旧缓存
self.addEventListener("activate", (event) => {
  console.log("Service Worker 激活中...");
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log("删除旧缓存：", cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        // 立即控制所有页面
        console.log("Service Worker 开始控制页面");
        return self.clients.claim();
      })
  );
});

// 拦截网络请求
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 跳过chrome-extension和其他非http请求
  if (!event.request.url.startsWith("http")) {
    return;
  }

  // 对于开发环境的特殊处理
  if (
    url.pathname.includes("@vite") ||
    url.pathname.includes("node_modules") ||
    url.pathname.includes("@react-refresh")
  ) {
    // 开发环境的模块请求，直接走网络
    return;
  }

  // 特殊处理文档请求（HTML页面）
  if (event.request.destination === "document") {
    event.respondWith(
      caches.match(event.request).then((response) => {
        if (response) {
          console.log("从缓存返回文档：", event.request.url);
          return response;
        }

        // 尝试网络请求
        return fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              // 缓存成功的响应
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                console.log("缓存文档：", event.request.url);
                cache.put(event.request, responseToCache);
              });
              return networkResponse;
            }
            throw new Error("网络响应无效");
          })
          .catch(() => {
            console.log("文档网络请求失败，返回离线页面：", event.request.url);
            // 网络失败时返回离线页面
            return caches.match("/offline.html").then((offlineResponse) => {
              if (offlineResponse) {
                return offlineResponse;
              }
              // 如果离线页面也没有缓存，返回一个基本的HTML响应
              return new Response(
                `<!DOCTYPE html>
                  <html>
                    <head>
                      <title>离线页面</title>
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
                          align-items: center;
                        }
                        h1 { font-size: 2em; margin-bottom: 20px; }
                        p { font-size: 1.2em; line-height: 1.6; }
                        .icon { font-size: 4em; margin-bottom: 20px; }
                      </style>
                    </head>
                    <body>
                      <div class="icon">📱</div>
                      <h1>您当前处于离线状态</h1>
                      <p>由于网络连接不可用，您正在查看此应用的离线版本。</p>
                      <p>当网络恢复时，页面将自动更新。</p>
                      <p>这是 HTML5 离线存储功能的演示。</p>
                    </body>
                  </html>`,
                {
                  headers: { "Content-Type": "text/html" },
                }
              );
            });
          });
      })
    );
    return;
  }

  // 处理其他资源请求（包括assets文件）
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 如果缓存中有，直接返回
      if (response) {
        console.log("从缓存返回：", event.request.url);
        return response;
      }

      // 尝试网络请求
      return fetch(event.request)
        .then((response) => {
          // 检查是否是有效响应
          if (
            !response ||
            response.status !== 200 ||
            response.type !== "basic"
          ) {
            return response;
          }

          // 判断是否应该缓存这个资源
          const responseUrl = new URL(response.url);
          const shouldCache =
            responseUrl.pathname === "/" ||
            responseUrl.pathname.endsWith(".html") ||
            responseUrl.pathname.endsWith(".js") ||
            responseUrl.pathname.endsWith(".css") ||
            responseUrl.pathname.endsWith(".json") ||
            responseUrl.pathname.endsWith(".svg") ||
            responseUrl.pathname.endsWith(".png") ||
            responseUrl.pathname.endsWith(".jpg") ||
            responseUrl.pathname.endsWith(".ico") ||
            responseUrl.pathname.includes("/assets/"); // 特别缓存assets目录下的文件

          if (shouldCache) {
            // 克隆响应用于缓存
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              console.log("缓存资源：", event.request.url);
              cache.put(event.request, responseToCache);
            });
          }

          return response;
        })
        .catch((err) => {
          console.log("资源网络请求失败：", event.request.url, err);

          // 对于关键资源（JS/CSS），如果网络失败且没有缓存，尝试返回基础的响应
          if (url.pathname.endsWith(".css")) {
            return new Response("/* CSS资源在离线时不可用 */", {
              headers: { "Content-Type": "text/css" },
            });
          } else if (url.pathname.endsWith(".js")) {
            return new Response("// JS资源在离线时不可用", {
              headers: { "Content-Type": "application/javascript" },
            });
          }

          // 其他资源返回undefined让浏览器处理
          return undefined;
        });
    })
  );
});

# HTML5 离线存储技术全面指南

## 📖 概述

本文档详细介绍了两种主要的 Web 离线存储技术：**Application Cache**（已废弃）和 **Service Worker**（现代推荐），包括它们的原理、使用方法、优缺点对比以及最佳实践。

---

## 🗂️ 目录

1. [技术对比总览](#技术对比总览)
2. [Application Cache 详解](#application-cache-详解)
3. [Service Worker 详解](#service-worker-详解)
4. [开发环境 vs 生产环境](#开发环境-vs-生产环境)
5. [最佳实践建议](#最佳实践建议)
6. [故障排除](#故障排除)

---

## 🔍 技术对比总览

| 特性           | Application Cache  | Service Worker |
| -------------- | ------------------ | -------------- |
| **当前状态**   | ❌ 已废弃          | ✅ 现代标准    |
| **浏览器支持** | 逐步移除           | 广泛支持       |
| **配置方式**   | 静态 manifest 文件 | JavaScript API |
| **缓存策略**   | 固定模式           | 灵活可编程     |
| **更新机制**   | 自动检测 manifest  | 手动控制       |
| **调试难度**   | 困难               | 相对容易       |
| **学习成本**   | 低                 | 中等           |
| **功能丰富度** | 基础               | 强大           |

---

## 🗃️ Application Cache 详解

### 基本概念

Application Cache 是 HTML5 早期推出的离线存储技术，通过声明式的 manifest 文件定义缓存资源。

### 实现步骤

#### 1. HTML 中声明 manifest

```html
<!DOCTYPE html>
<html manifest="/app.manifest">
  <head>
    <title>离线应用</title>
  </head>
  <body>
    <!-- 页面内容 -->
  </body>
</html>
```

#### 2. 创建 manifest 文件

```manifest
CACHE MANIFEST
# 版本 v1.0.0

CACHE:
# 需要缓存的资源
/
/index.html
/styles.css
/script.js
/images/logo.png

NETWORK:
# 总是需要网络访问的资源
*

FALLBACK:
# 离线时的回退页面
/ /offline.html
```

#### 3. JavaScript API 监听

```javascript
// 监听缓存状态
if (window.applicationCache) {
  const cache = window.applicationCache;

  // 状态检查
  switch (cache.status) {
    case cache.UNCACHED: // 0 - 未缓存
    case cache.IDLE: // 1 - 空闲
    case cache.CHECKING: // 2 - 检查中
    case cache.DOWNLOADING: // 3 - 下载中
    case cache.UPDATEREADY: // 4 - 更新就绪
    case cache.OBSOLETE: // 5 - 已过期
  }

  // 事件监听
  cache.addEventListener("cached", () => {
    console.log("资源已缓存");
  });

  cache.addEventListener("updateready", () => {
    cache.swapCache();
    location.reload();
  });
}
```

### 优点 ✅

- **简单易用**：声明式配置，学习成本低
- **自动管理**：浏览器自动处理缓存逻辑
- **兼容性好**：老版本浏览器支持

### 缺点 ❌

- **已被废弃**：现代浏览器正在移除支持
- **功能局限**：缓存策略固定，难以定制
- **调试困难**：缓存状态难以控制和调试
- **更新问题**：容易出现缓存卡住的情况
- **粒度粗糙**：无法精确控制单个资源

### 常见问题

1. **缓存卡住**：manifest 文件本身也会被缓存
2. **全量更新**：任何文件变化都需要重新下载所有资源
3. **调试困难**：开发过程中经常需要手动清除缓存

---

## ⚙️ Service Worker 详解

### 基本概念

Service Worker 是运行在浏览器背景的 JavaScript 脚本，可以拦截网络请求、管理缓存、实现离线功能等。

### 实现步骤

#### 1. 注册 Service Worker

```javascript
// 检查浏览器支持
if ("serviceWorker" in navigator) {
  // 注册 Service Worker
  navigator.serviceWorker
    .register("/sw.js")
    .then((registration) => {
      console.log("SW 注册成功:", registration);
    })
    .catch((error) => {
      console.log("SW 注册失败:", error);
    });
}
```

#### 2. Service Worker 脚本 (sw.js)

```javascript
const CACHE_NAME = "my-app-v1";
const urlsToCache = ["/", "/styles.css", "/script.js", "/offline.html"];

// 安装事件 - 缓存资源
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting(); // 立即激活
});

// 激活事件 - 清理旧缓存
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// 拦截网络请求
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 缓存中有就返回缓存
      if (response) {
        return response;
      }

      // 否则请求网络
      return fetch(event.request)
        .then((response) => {
          // 缓存响应
          if (response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          // 网络失败，返回离线页面
          if (event.request.destination === "document") {
            return caches.match("/offline.html");
          }
        });
    })
  );
});
```

#### 3. 缓存策略

Service Worker 支持多种缓存策略：

```javascript
// 1. Cache First（缓存优先）
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches
      .match(event.request)
      .then((response) => response || fetch(event.request))
  );
});

// 2. Network First（网络优先）
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// 3. Stale While Revalidate（过期重新验证）
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      const networkFetch = fetch(event.request).then((networkResponse) => {
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
        });
        return networkResponse;
      });

      return response || networkFetch;
    })
  );
});
```

### 优点 ✅

- **现代标准**：浏览器广泛支持，持续发展
- **功能强大**：可编程控制，策略灵活
- **精确控制**：可以精确控制每个请求的处理
- **调试友好**：Chrome DevTools 完善支持
- **渐进增强**：不影响基础功能的情况下增强体验
- **离线丰富**：支持复杂的离线场景

### 缺点 ❌

- **学习成本**：需要理解异步编程和缓存策略
- **复杂性高**：需要考虑各种边界情况
- **调试挑战**：异步操作的调试相对复杂
- **兼容性**：老版本浏览器不支持

---

## 🔄 开发环境 vs 生产环境

### 开发环境的挑战

在开发环境中使用 Service Worker 面临以下挑战：

1. **热更新冲突**：拦截 HMR 请求导致热更新失效
2. **模块动态加载**：开发时文件路径动态变化
3. **缓存干扰**：缓存可能影响开发调试

### 解决方案：环境适配

#### 开发环境 Service Worker (sw-dev.js)

```javascript
// 极简版本，只处理离线回退
const CACHE_NAME = "dev-offline-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.add("/offline.html");
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // 只处理导航请求
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match("/offline.html");
      })
    );
  }
  // 其他请求不拦截，让 Vite 处理
});
```

#### 环境检测与适配

```javascript
// 环境检测
const isDev =
  location.hostname === "localhost" || location.hostname === "127.0.0.1";

// 选择对应的 Service Worker
const swFile = isDev ? "/sw-dev.js" : "/sw.js";

navigator.serviceWorker.register(swFile);
```

### 环境对比表

| 特性               | 开发环境           | 生产环境       |
| ------------------ | ------------------ | -------------- |
| **Service Worker** | 简化版 (sw-dev.js) | 完整版 (sw.js) |
| **缓存策略**       | 仅离线回退         | 完整资源缓存   |
| **功能**           | 基础演示           | 完整离线体验   |
| **性能**           | 优化开发体验       | 优化用户体验   |
| **调试**           | 不干扰热更新       | 完整缓存调试   |

---

## 🎯 最佳实践建议

### 1. 技术选择

- ✅ **推荐**：新项目使用 Service Worker
- ❌ **避免**：新项目使用 Application Cache
- ⚠️ **迁移**：老项目逐步从 Application Cache 迁移到 Service Worker

### 2. 缓存策略

```javascript
// 不同资源使用不同策略
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.endsWith(".html")) {
    // HTML 文件：网络优先
    event.respondWith(networkFirstStrategy(event.request));
  } else if (url.pathname.includes("/api/")) {
    // API 请求：仅网络
    event.respondWith(fetch(event.request));
  } else {
    // 静态资源：缓存优先
    event.respondWith(cacheFirstStrategy(event.request));
  }
});
```

### 3. 版本管理

```javascript
const VERSION = "v1.2.3";
const CACHE_NAME = `my-app-${VERSION}`;

// 自动清理旧版本
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith("my-app-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
});
```

### 4. 离线页面设计

```html
<!DOCTYPE html>
<html>
  <head>
    <title>离线页面</title>
    <style>
      /* 内联样式，确保离线时也能正常显示 */
      body {
        font-family: Arial, sans-serif;
        text-align: center;
        padding: 50px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }
    </style>
  </head>
  <body>
    <h1>🔌 您当前处于离线状态</h1>
    <p>请检查网络连接后重试</p>
  </body>
</html>
```

### 5. 调试技巧

#### Chrome DevTools

1. **Application 面板** → **Service Workers**：查看 SW 状态
2. **Application 面板** → **Cache Storage**：查看缓存内容
3. **Network 面板** → **Offline**：模拟离线状态
4. **Console 面板**：查看 SW 日志

#### 常用调试代码

```javascript
// Service Worker 中添加详细日志
console.log("[SW] Install:", event);
console.log("[SW] Fetch:", event.request.url);
console.log("[SW] Cache hit:", response ? "YES" : "NO");

// 主线程监听 SW 更新
navigator.serviceWorker.addEventListener("controllerchange", () => {
  console.log("Service Worker 已更新");
  window.location.reload();
});
```

---

## 🔧 故障排除

### 常见问题与解决方案

#### 1. Service Worker 不更新

**问题**：修改了 SW 文件但浏览器没有更新

**解决方案**：

```javascript
// 强制更新
navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });

// 或者在 SW 中
self.addEventListener("install", (event) => {
  self.skipWaiting(); // 跳过等待
});
```

#### 2. 缓存过期问题

**问题**：资源被错误缓存，无法获取最新版本

**解决方案**：

```javascript
// 版本化缓存名称
const CACHE_NAME = `app-v${Date.now()}`;

// 或使用构建时间戳
const CACHE_NAME = `app-${BUILD_TIMESTAMP}`;
```

#### 3. 开发环境缓存干扰

**问题**：开发时 SW 缓存影响调试

**解决方案**：

```javascript
// 开发环境禁用缓存
if (process.env.NODE_ENV === "development") {
  // 不注册 Service Worker
} else {
  navigator.serviceWorker.register("/sw.js");
}
```

#### 4. 离线页面不显示

**问题**：网络断开后显示浏览器默认错误页

**解决方案**：

```javascript
// 确保离线页面被缓存
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.add("/offline.html"); // 必须成功缓存
    })
  );
});

// 网络失败时返回离线页面
self.addEventListener("fetch", (event) => {
  if (event.request.destination === "document") {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match("/offline.html");
      })
    );
  }
});
```

---

## 📚 参考资源

### 官方文档

- [Service Worker API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Cache API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Cache)

### 工具库

- [Workbox](https://developers.google.com/web/tools/workbox)：Google 的 PWA 工具库
- [sw-toolbox](https://github.com/GoogleChromeLabs/sw-toolbox)：Service Worker 工具库

### 在线工具

- [PWA Builder](https://www.pwabuilder.com/)：PWA 构建工具
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)：PWA 审计工具

---

## 📄 总结

| 方面         | Application Cache        | Service Worker     |
| ------------ | ------------------------ | ------------------ |
| **现状**     | 已废弃，不推荐使用       | 现代标准，推荐使用 |
| **适用场景** | 简单静态站点（历史遗留） | 现代 Web 应用      |
| **学习建议** | 了解原理即可             | 深入学习掌握       |
| **开发环境** | 同样的限制问题           | 需要特殊处理       |
| **生产环境** | 功能受限                 | 功能强大           |

**最终建议**：

- 🎯 **新项目**：直接使用 Service Worker
- 🔄 **旧项目**：计划迁移到 Service Worker
- 🚧 **开发环境**：使用简化版 SW，避免干扰开发体验
- 🚀 **生产环境**：使用完整版 SW，提供最佳用户体验

---

_本文档基于实际项目经验总结，持续更新中..._

import React, { useState, useEffect } from "react";
import { Card, Button, Typography, Space, Alert, Tag, Divider } from "antd";
import {
  WifiOutlined,
  DisconnectOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

const { Title, Paragraph, Text } = Typography;

const OfflineDemo: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cacheStatus, setCacheStatus] = useState<string>("unknown");
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const [serviceWorkerSupported, setServiceWorkerSupported] = useState(false);
  const [serviceWorkerRegistered, setServiceWorkerRegistered] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // 检查是否为开发环境
    const isDev =
      location.hostname === "localhost" || location.hostname === "127.0.0.1";

    // 检查Service Worker支持
    if ("serviceWorker" in navigator) {
      setServiceWorkerSupported(true);

      // 根据环境选择不同的Service Worker
      const swFile = isDev ? "/sw-dev.js" : "/sw.js";

      // 注册Service Worker
      navigator.serviceWorker
        .register(swFile)
        .then((registration) => {
          console.log(
            `Service Worker 注册成功 (${isDev ? "开发" : "生产"}环境):`,
            registration
          );
          setServiceWorkerRegistered(true);
        })
        .catch((error) => {
          console.log("Service Worker 注册失败:", error);
        });
    }

    // Application Cache 状态监听（已废弃但保留用于演示）
    if (window.applicationCache) {
      const cache = window.applicationCache;

      const updateCacheStatus = () => {
        switch (cache.status) {
          case cache.UNCACHED:
            setCacheStatus("未缓存");
            break;
          case cache.IDLE:
            setCacheStatus("空闲");
            break;
          case cache.CHECKING:
            setCacheStatus("检查中");
            break;
          case cache.DOWNLOADING:
            setCacheStatus("下载中");
            break;
          case cache.UPDATEREADY:
            setCacheStatus("更新就绪");
            break;
          case cache.OBSOLETE:
            setCacheStatus("已过期");
            break;
          default:
            setCacheStatus("未知");
        }
      };

      cache.addEventListener("checking", updateCacheStatus);
      cache.addEventListener("downloading", updateCacheStatus);
      cache.addEventListener("cached", () => {
        setCacheStatus("已缓存");
        setLastUpdate(new Date().toLocaleString());
      });
      cache.addEventListener("updateready", updateCacheStatus);
      cache.addEventListener("obsolete", updateCacheStatus);
      cache.addEventListener("error", () => setCacheStatus("错误"));

      updateCacheStatus();
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleCheckForUpdate = () => {
    if (window.applicationCache) {
      try {
        window.applicationCache.update();
      } catch (error) {
        console.error("检查更新失败:", error);
      }
    }
  };

  const handleSwapCache = () => {
    if (
      window.applicationCache &&
      window.applicationCache.status === window.applicationCache.UPDATEREADY
    ) {
      try {
        window.applicationCache.swapCache();
        window.location.reload();
      } catch (error) {
        console.error("交换缓存失败:", error);
      }
    }
  };

  const simulateOffline = () => {
    // 注意：这只是模拟，实际的离线测试需要在浏览器开发者工具中进行
    alert(
      '请在浏览器开发者工具的Network面板中选择"Offline"来测试真正的离线功能'
    );
  };

  return (
    <div>
      <Title level={1}>🔧 离线存储实时演示</Title>

      <Alert
        message="重要说明"
        description="Application Cache API 已被废弃！现代浏览器推荐使用 Service Worker。本页面同时演示了两种技术。"
        type="warning"
        showIcon
        style={{ marginBottom: 24 }}
      />

      {(location.hostname === "localhost" ||
        location.hostname === "127.0.0.1") && (
        <Alert
          message="开发环境提醒"
          description="您当前在开发环境中。由于 Vite 的热更新机制与 Service Worker 可能冲突，建议在生产环境（pnpm run build && pnpm run preview）中测试完整的离线功能。"
          type="info"
          showIcon
          action={
            <Button
              size="small"
              onClick={() => window.open("http://localhost:4173/", "_blank")}
            >
              打开生产版本
            </Button>
          }
          style={{ marginBottom: 24 }}
        />
      )}

      <Card
        title="🆕 现代离线存储 (Service Worker)"
        style={{ marginBottom: 24 }}
      >
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div>
            Service Worker 支持:
            <Tag
              color={serviceWorkerSupported ? "green" : "red"}
              icon={
                serviceWorkerSupported ? (
                  <CheckCircleOutlined />
                ) : (
                  <CloseCircleOutlined />
                )
              }
            >
              {serviceWorkerSupported ? "支持" : "不支持"}
            </Tag>
          </div>

          <div>
            Service Worker 状态:
            <Tag
              color={serviceWorkerRegistered ? "green" : "orange"}
              icon={
                serviceWorkerRegistered ? (
                  <CheckCircleOutlined />
                ) : (
                  <CloseCircleOutlined />
                )
              }
            >
              {serviceWorkerRegistered ? "已注册" : "未注册"}
            </Tag>
          </div>

          {serviceWorkerRegistered && (
            <Alert
              message="Service Worker 已启用"
              description="现在您可以断网测试了！页面和资源已被缓存，离线时会显示离线页面。"
              type="success"
              showIcon
            />
          )}
        </Space>
      </Card>

      <Card title="🌐 网络状态检测" style={{ marginBottom: 24 }}>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div>
            当前网络状态:{" "}
            <Tag
              color={isOnline ? "green" : "red"}
              icon={isOnline ? <WifiOutlined /> : <DisconnectOutlined />}
            >
              {isOnline ? "在线" : "离线"}
            </Tag>
          </div>

          <div>
            缓存状态 (Application Cache): <Tag color="blue">{cacheStatus}</Tag>
          </div>

          {lastUpdate && (
            <div>
              最后更新时间: <Text type="secondary">{lastUpdate}</Text>
            </div>
          )}
        </Space>
      </Card>

      <Card title="⚙️ 缓存操作" style={{ marginBottom: 24 }}>
        <Space wrap>
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={handleCheckForUpdate}
            disabled={!window.applicationCache}
          >
            检查更新 (Application Cache)
          </Button>

          <Button
            onClick={handleSwapCache}
            disabled={
              !window.applicationCache ||
              window.applicationCache.status !==
                window.applicationCache.UPDATEREADY
            }
          >
            应用更新
          </Button>

          <Button onClick={simulateOffline}>模拟离线测试</Button>
        </Space>
      </Card>

      <Card title="🔄 两种离线存储方案对比" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: "16px" }}>
          <div style={{ flex: 1 }}>
            <Title level={4}>❌ Application Cache (已废弃)</Title>
            <ul>
              <li>基于 manifest 文件</li>
              <li>缓存控制有限</li>
              <li>现代浏览器不推荐</li>
              <li>可能出现缓存卡住问题</li>
            </ul>
          </div>
          <div style={{ flex: 1 }}>
            <Title level={4}>✅ Service Worker (推荐)</Title>
            <ul>
              <li>JavaScript API 控制</li>
              <li>灵活的缓存策略</li>
              <li>现代浏览器标准</li>
              <li>支持复杂离线场景</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card title="📋 当前缓存清单" style={{ marginBottom: 24 }}>
        <Paragraph>
          <Title level={4}>Service Worker 缓存:</Title>
          <ul>
            <li>/ (主页)</li>
            <li>/index.html</li>
            <li>/offline.html</li>
            <li>/vite.svg (图标)</li>
            <li>动态缓存的其他资源...</li>
          </ul>
        </Paragraph>

        <Divider />

        <Paragraph>
          <Title level={4}>Application Cache 资源:</Title>
          <ul>
            <li>/ (主页)</li>
            <li>/vite.svg (图标)</li>
            <li>/src/main.tsx (主文件)</li>
            <li>/src/App.tsx (应用组件)</li>
            <li>其他静态资源...</li>
          </ul>
        </Paragraph>

        <Divider />

        <Paragraph>
          <Title level={4}>FALLBACK 配置:</Title>
          <ul>
            <li>/ → /offline.html (离线时显示的页面)</li>
          </ul>
        </Paragraph>
      </Card>

      <Card title="🧪 离线测试步骤" style={{ marginBottom: 24 }}>
        {location.hostname === "localhost" ||
        location.hostname === "127.0.0.1" ? (
          <div>
            <Title level={4}>开发环境测试步骤：</Title>
            <ol>
              <li>确保页面已完全加载（Service Worker 显示"已注册"）</li>
              <li>打开浏览器开发者工具（F12）</li>
              <li>切换到 Network（网络）面板</li>
              <li>勾选 "Offline" 复选框模拟离线状态</li>
              <li>刷新页面，应该看到开发环境专用的离线页面</li>
            </ol>
            <Alert
              type="warning"
              message="开发环境限制"
              description="开发环境使用简化版 Service Worker，只提供基本的离线页面回退功能，不会缓存应用资源。"
              style={{ marginTop: 16 }}
            />
            <div style={{ marginTop: 16 }}>
              <Button
                type="primary"
                onClick={() => window.open("http://localhost:4173/", "_blank")}
              >
                体验完整功能（生产环境）
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Title level={4}>生产环境测试步骤：</Title>
            <ol>
              <li>确保页面已完全加载（Service Worker 显示"已注册"）</li>
              <li>打开浏览器开发者工具（F12）</li>
              <li>切换到 Network（网络）面板</li>
              <li>勾选 "Offline" 复选框模拟离线状态</li>
              <li>刷新页面，观察是否能正常显示或显示离线页面</li>
              <li>在 Application 面板中查看 Service Worker 和缓存状态</li>
            </ol>
          </div>
        )}
      </Card>
    </div>
  );
};

export default OfflineDemo;

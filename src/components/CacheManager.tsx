import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Typography,
  Space,
  Table,
  Alert,
  Modal,
  Progress,
} from "antd";
import {
  DeleteOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

interface CacheInfo {
  key: string;
  name: string;
  status: string;
  size?: string;
}

const CacheManager: React.FC = () => {
  const [cacheInfo, setCacheInfo] = useState<CacheInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    loadCacheInfo();
  }, []);

  const loadCacheInfo = () => {
    const info: CacheInfo[] = [];

    if (window.applicationCache) {
      const cache = window.applicationCache;
      let status = "";

      switch (cache.status) {
        case cache.UNCACHED:
          status = "未缓存";
          break;
        case cache.IDLE:
          status = "空闲";
          break;
        case cache.CHECKING:
          status = "检查中";
          break;
        case cache.DOWNLOADING:
          status = "下载中";
          break;
        case cache.UPDATEREADY:
          status = "更新就绪";
          break;
        case cache.OBSOLETE:
          status = "已过期";
          break;
        default:
          status = "未知";
      }

      info.push({
        key: "appcache",
        name: "Application Cache",
        status: status,
        size: "约 2MB",
      });
    }

    // 检查其他存储
    if ("localStorage" in window) {
      const localStorageSize = JSON.stringify(localStorage).length;
      info.push({
        key: "localStorage",
        name: "Local Storage",
        status: localStorageSize > 0 ? "有数据" : "空",
        size: `${(localStorageSize / 1024).toFixed(2)} KB`,
      });
    }

    if ("sessionStorage" in window) {
      const sessionStorageSize = JSON.stringify(sessionStorage).length;
      info.push({
        key: "sessionStorage",
        name: "Session Storage",
        status: sessionStorageSize > 0 ? "有数据" : "空",
        size: `${(sessionStorageSize / 1024).toFixed(2)} KB`,
      });
    }

    setCacheInfo(info);
  };

  const clearCache = (type: string) => {
    Modal.confirm({
      title: "确认清除缓存",
      content: `你确定要清除 ${type} 的数据吗？这个操作不可撤销。`,
      onOk: () => {
        switch (type) {
          case "localStorage":
            localStorage.clear();
            break;
          case "sessionStorage":
            sessionStorage.clear();
            break;
          case "appcache":
            // Application Cache 不能通过 JavaScript 直接清除
            Modal.info({
              title: "提示",
              content:
                "Application Cache 需要手动在浏览器设置中清除，或者更新 manifest 文件版本。",
            });
            return;
        }
        loadCacheInfo();
      },
    });
  };

  const updateCache = () => {
    if (!window.applicationCache) {
      Modal.warning({
        title: "不支持",
        content: "当前浏览器不支持 Application Cache",
      });
      return;
    }

    setLoading(true);
    setProgress(0);

    const cache = window.applicationCache;

    const handleProgress = () => {
      setProgress((prev) => Math.min(prev + 20, 90));
    };

    const handleComplete = () => {
      setProgress(100);
      setTimeout(() => {
        setLoading(false);
        setProgress(0);
        loadCacheInfo();
      }, 500);
    };

    cache.addEventListener("checking", handleProgress);
    cache.addEventListener("downloading", handleProgress);
    cache.addEventListener("cached", handleComplete);
    cache.addEventListener("updateready", handleComplete);
    cache.addEventListener("error", () => {
      setLoading(false);
      setProgress(0);
      Modal.error({
        title: "更新失败",
        content: "缓存更新过程中发生错误",
      });
    });

    try {
      cache.update();
    } catch (error) {
      setLoading(false);
      setProgress(0);
      Modal.error({
        title: "更新失败",
        content: "无法检查缓存更新",
      });
    }
  };

  const columns = [
    {
      title: "存储类型",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
    },
    {
      title: "大小",
      dataIndex: "size",
      key: "size",
    },
    {
      title: "操作",
      key: "action",
      render: (_: any, record: CacheInfo) => (
        <Space>
          <Button
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => clearCache(record.key)}
            disabled={record.key === "appcache"}
          >
            清除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={1}>⚙️ 缓存管理</Title>

      <Alert
        message="缓存管理工具"
        description="在这里你可以查看和管理各种浏览器存储机制的状态。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Card title="📊 缓存状态概览" style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          <div style={{ marginBottom: 16 }}>
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={updateCache}
              loading={loading}
              style={{ marginRight: 8 }}
            >
              更新缓存
            </Button>
            <Button icon={<InfoCircleOutlined />} onClick={loadCacheInfo}>
              刷新状态
            </Button>
          </div>

          {loading && (
            <div>
              <Text>正在更新缓存...</Text>
              <Progress percent={progress} style={{ marginTop: 8 }} />
            </div>
          )}

          <Table
            columns={columns}
            dataSource={cacheInfo}
            pagination={false}
            size="small"
          />
        </Space>
      </Card>

      <Card title="🔧 缓存操作说明" style={{ marginBottom: 24 }}>
        <Space direction="vertical">
          <div>
            <Text strong>Local Storage:</Text>{" "}
            持久化本地存储，数据不会过期，除非手动清除
          </div>
          <div>
            <Text strong>Session Storage:</Text>{" "}
            会话存储，标签页关闭后数据自动清除
          </div>
          <div>
            <Text strong>Application Cache:</Text>{" "}
            HTML5离线应用缓存，需要通过manifest文件管理
          </div>
        </Space>
      </Card>

      <Card title="💡 使用建议">
        <ul>
          <li>Application Cache 已被弃用，推荐使用 Service Workers</li>
          <li>定期清理不必要的本地存储数据</li>
          <li>合理设置缓存策略，平衡性能和存储空间</li>
          <li>在开发时注意缓存可能导致的问题</li>
        </ul>
      </Card>
    </div>
  );
};

export default CacheManager;

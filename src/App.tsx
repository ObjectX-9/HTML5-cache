import React, { useState } from "react";
import { Layout, Menu, Typography, ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import Tutorial from "./components/Tutorial";
import OfflineDemo from "./components/OfflineDemo";
import CacheManager from "./components/CacheManager";
import "./styles/App.less";

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

type MenuItem = {
  key: string;
  label: string;
  component: React.ComponentType;
};

const menuItems: MenuItem[] = [
  { key: "tutorial", label: "📚 教程介绍", component: Tutorial },
  { key: "demo", label: "🔧 实时演示", component: OfflineDemo },
  { key: "cache", label: "⚙️ 缓存管理", component: CacheManager },
];

const App: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState("tutorial");

  const currentComponent =
    menuItems.find((item) => item.key === selectedKey)?.component || Tutorial;
  const CurrentComponent = currentComponent;

  return (
    <ConfigProvider locale={zhCN}>
      <Layout style={{ minHeight: "100vh" }}>
        <Header className="header">
          <div className="logo">
            <Title level={3} style={{ color: "white", margin: 0 }}>
              🚀 HTML5 离线存储教程
            </Title>
          </div>
        </Header>
        <Layout>
          <Sider width={240} className="site-layout-background">
            <Menu
              mode="inline"
              selectedKeys={[selectedKey]}
              style={{ height: "100%", borderRight: 0 }}
              onSelect={({ key }) => setSelectedKey(key)}
              items={menuItems.map((item) => ({
                key: item.key,
                label: item.label,
              }))}
            />
          </Sider>
          <Layout style={{ padding: "0 24px 24px" }}>
            <Content
              className="site-layout-background"
              style={{ padding: 24, margin: 0, minHeight: 280 }}
            >
              <CurrentComponent />
            </Content>
          </Layout>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default App;

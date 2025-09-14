import React from "react";
import { Typography, Card, Steps, Alert, Tag } from "antd";

const { Title, Paragraph, Text } = Typography;

const Tutorial: React.FC = () => {
  const steps = [
    {
      title: "在HTML中添加manifest属性",
      description: "在html标签中添加manifest属性指向清单文件",
    },
    {
      title: "创建manifest文件",
      description: "编写.manifest文件，定义缓存资源、网络资源和回退资源",
    },
    {
      title: "通过JavaScript管理缓存",
      description: "使用window.applicationCache API控制缓存行为",
    },
  ];

  return (
    <div>
      <Title level={1}>📚 HTML5 离线存储教程</Title>

      <Alert
        message="重要提示"
        description="Application Cache API 已被弃用，现代浏览器推荐使用 Service Workers。本教程仅用于学习目的。"
        type="warning"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Card title="💡 什么是离线存储？" style={{ marginBottom: 24 }}>
        <Paragraph>
          离线存储指的是：在用户没有与因特网连接时，可以正常访问站点或应用，
          在用户与因特网连接时，更新用户机器上的缓存文件。
        </Paragraph>
      </Card>

      <Card title="⚙️ 工作原理" style={{ marginBottom: 24 }}>
        <Paragraph>
          HTML5的离线存储是基于一个新建的 <Text code>.appcache</Text>{" "}
          文件的缓存机制
          (不是存储技术)，通过这个文件上的解析清单离线存储资源，这些资源就会像cookie一样被存储了下来。
          之后当网络在处于离线状态下时，浏览器会通过被离线存储的数据进行页面展示。
        </Paragraph>
      </Card>

      <Card title="🚀 使用步骤" style={{ marginBottom: 24 }}>
        <Steps direction="vertical" current={-1} items={steps} />
      </Card>

      <Card title="📝 Manifest文件语法" style={{ marginBottom: 24 }}>
        <Title level={4}>CACHE 部分</Title>
        <Paragraph>
          <Tag color="blue">CACHE:</Tag> 表示需要离线存储的资源列表，
          由于包含manifest文件的页面将被自动离线存储，所以不需要把页面自身也列出来。
        </Paragraph>

        <Title level={4}>NETWORK 部分</Title>
        <Paragraph>
          <Tag color="green">NETWORK:</Tag>{" "}
          表示在它下面列出来的资源只有在在线的情况下才能访问，
          他们不会被离线存储，所以在离线情况下无法使用这些资源。
        </Paragraph>

        <Title level={4}>FALLBACK 部分</Title>
        <Paragraph>
          <Tag color="orange">FALLBACK:</Tag> 表示如果访问第一个资源失败，
          那么就使用第二个资源来替换他。比如：<Text code>/ /offline.html</Text>
          表示如果访问根目录下任何一个资源失败了，那么就去访问 offline.html。
        </Paragraph>
      </Card>

      <Card title="🔄 如何更新缓存" style={{ marginBottom: 24 }}>
        <ol>
          <li>更新 manifest 文件（最常用）</li>
          <li>通过 JavaScript 操作 applicationCache API</li>
          <li>清除浏览器缓存</li>
        </ol>
      </Card>

      <Card title="⚠️ 注意事项" style={{ marginBottom: 24 }}>
        <ul>
          <li>
            浏览器对缓存数据的容量限制可能不太一样（某些浏览器设置的限制是每个站点
            5MB）
          </li>
          <li>
            如果 manifest
            文件，或者内部列举的某一个文件不能正常下载，整个更新过程都将失败
          </li>
          <li>引用 manifest 的 html 必须与 manifest 文件同源，在同一个域下</li>
          <li>FALLBACK 中的资源必须和 manifest 文件同源</li>
          <li>
            当一个资源被缓存后，该浏览器直接请求这个绝对路径也会访问缓存中的资源
          </li>
          <li>
            站点中的其他页面即使没有设置 manifest
            属性，请求的资源如果在缓存中也从缓存中访问
          </li>
          <li>当 manifest 文件发生改变时，资源请求本身也会触发更新</li>
        </ul>
      </Card>
    </div>
  );
};

export default Tutorial;

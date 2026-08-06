# MCP Server 示例

这是一个基于官方 JavaScript SDK 的标准 MCP Server，使用 `stdio` 传输，可被 Codex、Claude Desktop 等 MCP 客户端启动。

## 安装与启动

在此目录执行：

```powershell
npm install
npm start
```

服务通过标准输入/输出与客户端通信，直接运行时没有终端交互界面；请勿向标准输出写入普通日志。

## MCP 客户端配置

将下面配置加入客户端的 MCP 配置文件。将路径替换为实际项目路径：

```json
{
  "mcpServers": {
    "example-mcp-server": {
      "command": "node",
      "args": ["D:\\repository\\ai-agent-project\\ai-agent\\MCP Server\\server.js"]
    }
  }
}
```

## 已提供工具

- `add`：输入 `a` 和 `b` 两个数字，返回相加结果。
- `greet`：输入 `name`，返回问候语。

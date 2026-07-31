import "dotenv/config";
import { HumanMessage } from "@langchain/core/messages";

// 动态导入 agent，避免触发完整编译链
const { agent } = await import("../agent.mjs");

// 测试智能体
const agentFinalState = await agent.invoke(
    { messages: [new HumanMessage("武汉目前的天气怎么样？")] },
    { configurable: { thread_id: "42" } },
);

console.log(
    agentFinalState.messages[agentFinalState.messages.length - 1].content,
);

const agentNextState = await agent.invoke(
    { messages: [new HumanMessage("汉阳呢？")] },
    { configurable: { thread_id: "42" } },
);

console.log(
    agentNextState.messages[agentNextState.messages.length - 1].content,
);
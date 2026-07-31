import "dotenv/config";
import { TavilySearch } from "@langchain/tavily";
import { ChatDeepSeek } from "@langchain/deepseek";
import { MemorySaver, StateGraph, MessagesAnnotation, START } from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";

// 定义智能体（Agent）要使用的工具
const agentTools = [new TavilySearch({ maxResults: 3 })];
// 将工具绑定到模型上，以便模型知道它可以调用这些工具
const agentModel = new ChatDeepSeek({ temperature: 0, model: "deepseek-v4-flash" }).bindTools(agentTools);

// 定义调用模型的节点函数
const callModel = async (state: typeof MessagesAnnotation.State) => {
    const response = await agentModel.invoke(state.messages);
    // 返回一个包含 "messages" 列表的对象。
    // MessagesAnnotation 的 reducer 会自动将这些新消息追加到状态历史中。
    return { messages: [response] };
};

// 定义状态图（State Graph）
const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addNode("tools", new ToolNode(agentTools))
    .addEdge(START, "agent")
    .addConditionalEdges("agent", toolsCondition)
    .addEdge("tools", "agent");

// 初始化内存以在多次图运行之间持久化状态（记忆）
const agentCheckpointer = new MemorySaver();

// 将工作流编译为带检查点的可运行智能体
export const agent = workflow.compile({ checkpointer: agentCheckpointer });
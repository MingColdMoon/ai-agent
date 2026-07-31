import "dotenv/config";
import { TavilySearch } from "@langchain/tavily";
import { ChatDeepSeek } from "@langchain/deepseek";
import { MemorySaver, StateGraph, MessagesAnnotation, START } from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { DynamicTool } from "@langchain/core/tools";

// 获取当前日期用于矫正AI问答的时间
const getCurrentDate = new DynamicTool({
    name: "get_current_date",
    description: "获取当前日期。当用户询问\"今天\"、\"当前\"、\"现在\"等涉及时间的问题时，调用此工具获取准确的当前日期。",
    func: async () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        const weekday = weekdays[now.getDay()];
        return `今天是 ${year}年${month}月${day}日 ${weekday}`;
    },
});

// 定义智能体（Agent）要使用的工具
const agentTools = [getCurrentDate, new TavilySearch({ maxResults: 3 })];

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
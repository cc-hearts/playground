import type { ThoughtChainItemType } from '@ant-design/x'

export interface ReplyCode {
  lang: string
  source: string
}

export interface MockReply {
  content: string
  /** 思维链节点，存在时由 ai 角色的 header 插槽渲染 ThoughtChain */
  thoughts?: ThoughtChainItemType[]
  /** 代码片段，存在时由 ai 角色的 contentRender 渲染 CodeHighlighter */
  code?: ReplyCode
}

export interface ChatMessage {
  key: string
  role: 'user' | 'ai'
  content: string
  status: 'loading' | 'success' | 'abort'
  thoughts?: ThoughtChainItemType[]
  code?: ReplyCode
}

const BUBBLE_CODE = `import { Bubble } from '@ant-design/x';

const App = () => (
  <Bubble
    placement="start"
    content="Hello world!"
    typing={{ effect: 'typing', step: 3, interval: 20 }}
  />
);`

/**
 * 无后端依赖的演示回复，按轮次循环三种形态：
 * 0 纯文本（验证 typing 打字动画）、1 带思维链、2 带代码块。
 */
export function createReply(prompt: string, turn: number): MockReply {
  switch (turn % 3) {
    case 1:
      return {
        content: `关于「${prompt}」，先拆成三步：确认组件入口、补齐依赖、跑通构建。下面是本次的推理过程。`,
        thoughts: [
          {
            key: 'understand',
            title: '解析问题',
            description: '识别为组件使用类问题',
            content: `原始输入：${prompt}`,
            status: 'success',
          },
          {
            key: 'plan',
            title: '制定方案',
            description: '按官方文档顺序落地',
            content: '安装 @ant-design/x → 引入组件 → 校验版本与 peerDependencies',
            status: 'success',
          },
          {
            key: 'answer',
            title: '输出结论',
            description: '见气泡正文',
            status: 'success',
          },
        ],
      }
    case 2:
      return {
        content: `这是「${prompt}」对应的最小可用写法。Bubble 的 content 为字符串（或 contentRender 返回字符串）时才启用打字动画，所以这条回复改用内容插槽渲染代码块。`,
        code: { lang: 'tsx', source: BUBBLE_CODE },
      }
    default:
      return {
        content: `收到：${prompt}\n\n这是本地模拟回复，没有请求真实模型。Sender 完全受控：输入值、loading 状态和中断都由页面自己维护。`,
      }
  }
}

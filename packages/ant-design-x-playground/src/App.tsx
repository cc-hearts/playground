import { useEffect, useRef, useState } from 'react'
import {
  Actions,
  Attachments,
  Bubble,
  CodeHighlighter,
  Conversations,
  Prompts,
  Sender,
  ThoughtChain,
  Welcome,
  XProvider,
  version as xVersion,
  type AttachmentsProps,
  type BubbleItemType,
  type BubbleListProps,
  type ConversationItemType,
  type PromptsItemType,
} from '@ant-design/x'
import { App as AntdApp, Avatar, Button, Flex, Typography, version as antdVersion } from 'antd'
import {
  CommentOutlined,
  CopyOutlined,
  MessageOutlined,
  PaperClipOutlined,
  RedoOutlined,
  RobotOutlined,
  SendOutlined,
  ThunderboltOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { createReply, type ChatMessage } from './chat'
import './App.css'

type AttachmentItem = NonNullable<AttachmentsProps['items']>[number]

const INITIAL_CONVERSATIONS: ConversationItemType[] = [
  { key: 'overview', label: '组件总览', icon: <MessageOutlined />, group: '示例会话' },
  { key: 'vite', label: 'Vite 接入步骤', icon: <ThunderboltOutlined />, group: '示例会话' },
]

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  overview: [
    {
      key: 'seed-1',
      role: 'user',
      content: '在这个 playground 里能看到哪些组件？',
      status: 'success',
    },
    {
      key: 'seed-2',
      role: 'ai',
      content:
        '左侧是 Conversations 会话列表，中间是 Bubble.List 消息流，底部是 Sender 输入框。\n\n空会话时展示 Welcome + Prompts，助手消息带 Actions 操作栏，附带思维链的消息会额外渲染 ThoughtChain。',
      status: 'success',
      thoughts: [
        {
          key: 'route',
          title: '确定展示范围',
          description: '按官方 Vite 指南的最小接线扩展示例组件',
          status: 'success',
        },
        {
          key: 'render',
          title: '挂载组件',
          description: 'Bubble.List / Sender / Conversations / Prompts / ThoughtChain',
          status: 'success',
        },
      ],
    },
  ],
  vite: [],
}

const PROMPT_ITEMS: PromptsItemType[] = [
  {
    key: 'Bubble 的打字动画怎么开启？',
    label: 'Bubble 气泡',
    description: '打字动画、头像与插槽',
    icon: <MessageOutlined />,
  },
  {
    key: 'Sender 输入框如何做到受控与中断？',
    label: 'Sender 输入框',
    description: '受控值、loading、onCancel',
    icon: <SendOutlined />,
  },
  {
    key: '还有哪些进阶组件？',
    label: '进阶组件',
    description: '思维链、代码高亮、附件上传',
    icon: <RobotOutlined />,
    children: [
      { key: 'ThoughtChain 怎么展示推理过程？', label: 'ThoughtChain' },
      { key: 'CodeHighlighter 怎么渲染代码？', label: 'CodeHighlighter' },
      { key: 'Attachments 怎么接入上传？', label: 'Attachments' },
    ],
  },
]

const USER_AVATAR = <Avatar icon={<UserOutlined />} />

function Playground() {
  const { message } = AntdApp.useApp()
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS)
  const [activeKey, setActiveKey] = useState('overview')
  const [messagesMap, setMessagesMap] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [attachments, setAttachments] = useState<AttachmentItem[]>([])
  const [headerOpen, setHeaderOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const timersRef = useRef<number[]>([])
  const seqRef = useRef(0)
  const turnRef = useRef(0)

  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach(window.clearTimeout)
  }, [])

  const messages = messagesMap[activeKey] ?? []
  const hasMessage = messages.length > 0

  const updateMessages = (key: string, updater: (list: ChatMessage[]) => ChatMessage[]) => {
    setMessagesMap((prev) => ({ ...prev, [key]: updater(prev[key] ?? []) }))
  }

  /** 用本地定时器模拟一次流式回复：先占位 loading，再补内容并触发打字动画 */
  const scheduleReply = (prompt: string, aiKey: string, conversationKey: string) => {
    const reply = createReply(prompt, turnRef.current++)
    setPending(true)
    timersRef.current.push(
      window.setTimeout(() => {
        updateMessages(conversationKey, (list) =>
          list.map((item) =>
            item.key === aiKey ? { ...item, ...reply, status: 'success' as const } : item,
          ),
        )
        setPending(false)
      }, 900),
    )
  }

  const ask = (text: string) => {
    const prompt = text.trim()
    if (!prompt || pending) {
      return
    }

    const userKey = `m${++seqRef.current}`
    const aiKey = `m${++seqRef.current}`
    const files = attachments.map((file) => file.name)

    updateMessages(activeKey, (list) => [
      ...list,
      {
        key: userKey,
        role: 'user',
        content: files.length ? `${prompt}\n\n附件：${files.join('、')}` : prompt,
        status: 'success',
      },
      { key: aiKey, role: 'ai', content: '', status: 'loading' },
    ])

    setInput('')
    setAttachments([])
    setHeaderOpen(false)
    scheduleReply(prompt, aiKey, activeKey)
  }

  const regenerate = (aiKey: string) => {
    if (pending) {
      return
    }
    const index = messages.findIndex((item) => item.key === aiKey)
    if (index < 1) {
      return
    }
    const prompt = messages[index - 1].content
    updateMessages(activeKey, (list) =>
      list.map((item) =>
        item.key === aiKey ? { key: aiKey, role: 'ai', content: '', status: 'loading' } : item,
      ),
    )
    scheduleReply(prompt, aiKey, activeKey)
  }

  const abort = () => {
    timersRef.current.forEach(window.clearTimeout)
    timersRef.current = []
    setPending(false)
    updateMessages(activeKey, (list) =>
      list.map((item) =>
        item.status === 'loading'
          ? { ...item, content: '已取消本次生成', status: 'abort' as const }
          : item,
      ),
    )
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      message.success('已复制到剪贴板')
    } catch {
      message.error('当前环境不允许访问剪贴板')
    }
  }

  const createConversation = () => {
    const key = `chat-${++seqRef.current}`
    setConversations((prev) => [
      ...prev,
      { key, label: `新会话 ${seqRef.current}`, icon: <CommentOutlined />, group: '我的会话' },
    ])
    setActiveKey(key)
  }

  const roles: NonNullable<BubbleListProps['role']> = {
    ai: (data) => ({
      placement: 'start',
      variant: 'outlined',
      avatar: <Avatar icon={<RobotOutlined />} style={{ backgroundColor: '#1677ff' }} />,
      loading: data.status === 'loading',
      typing: data.extraInfo?.code ? false : { effect: 'typing', step: 3, interval: 18 },
      header: data.extraInfo?.thoughts ? (
        <ThoughtChain
          items={data.extraInfo.thoughts}
          defaultExpandedKeys={[]}
          className="thought-chain"
        />
      ) : undefined,
      contentRender: (content: string, info) =>
        info.extraInfo?.code ? (
          <Flex vertical gap={12}>
            <span className="reply-text">{content}</span>
            <CodeHighlighter lang={info.extraInfo.code.lang}>
              {info.extraInfo.code.source}
            </CodeHighlighter>
          </Flex>
        ) : (
          content
        ),
      footer: (content: string, info) => (
        <Actions
          items={[
            { key: 'copy', label: '复制', icon: <CopyOutlined />, onItemClick: () => copy(content) },
            {
              key: 'regenerate',
              label: '重新生成',
              icon: <RedoOutlined />,
              onItemClick: () => regenerate(String(info.key)),
            },
          ]}
        />
      ),
    }),
    user: { placement: 'end', variant: 'filled', avatar: USER_AVATAR },
  }

  const bubbleItems: BubbleItemType[] = messages.map((item) => ({
    key: item.key,
    role: item.role,
    content: item.content,
    status: item.status,
    extraInfo: { thoughts: item.thoughts, code: item.code },
  }))

  return (
    <main className="page">
      <aside className="sidebar">
        <div className="brand">
          <Typography.Title level={4}>Ant Design X</Typography.Title>
          <Typography.Text type="secondary">
            x {xVersion} · antd {antdVersion}
          </Typography.Text>
        </div>
        <Conversations
          items={conversations}
          activeKey={activeKey}
          onActiveChange={(key) => setActiveKey(String(key))}
          groupable
          creation={{ label: '新会话', onClick: createConversation }}
        />
      </aside>

      <section className="chat">
        <header className="chat-header">
          <div>
            <Typography.Title level={5}>Vite + React playground</Typography.Title>
            <Typography.Text type="secondary">
              回复由本地模拟生成，不请求真实模型
            </Typography.Text>
          </div>
          <Button
            type="text"
            onClick={() => updateMessages(activeKey, () => [])}
            disabled={!hasMessage}
          >
            清空会话
          </Button>
        </header>

        <div className="chat-body">
          {hasMessage ? (
            <Bubble.List
              items={bubbleItems}
              role={roles}
              autoScroll
              style={{ height: '100%' }}
            />
          ) : (
            <Flex vertical align="center" gap={24} className="empty-state">
              <Welcome
                variant="filled"
                icon={
                  <Avatar size={64} icon={<RobotOutlined />} style={{ backgroundColor: '#1677ff' }} />
                }
                title="Ant Design X playground"
                description="按官方《在 Vite 中使用》接通 @ant-design/x，再补上会话、思维链、代码高亮与附件上传。"
              />
              <Prompts items={PROMPT_ITEMS} wrap onItemClick={({ data }) => ask(data.key)} />
            </Flex>
          )}
        </div>

        <footer className="chat-sender">
          <Sender
            value={input}
            onChange={setInput}
            onSubmit={ask}
            onCancel={abort}
            loading={pending}
            placeholder="输入问题，Enter 发送 / Shift + Enter 换行"
            autoSize={{ minRows: 1, maxRows: 4 }}
            prefix={
              <Button
                type="text"
                icon={<PaperClipOutlined />}
                onClick={() => setHeaderOpen(!headerOpen)}
              />
            }
            header={
              <Sender.Header
                title="附件"
                open={headerOpen}
                onOpenChange={setHeaderOpen}
                styles={{ content: { padding: 0 } }}
              >
                <Attachments
                  beforeUpload={() => false}
                  items={attachments}
                  onChange={({ fileList }) => setAttachments(fileList)}
                  placeholder={(type) =>
                    type === 'drop'
                      ? { title: '拖拽文件到这里', description: '演示用，文件不会真正上传' }
                      : { icon: <PaperClipOutlined />, title: '上传附件' }
                  }
                />
              </Sender.Header>
            }
          />
        </footer>
      </section>
    </main>
  )
}

function App() {
  return (
    <XProvider theme={{ token: { borderRadius: 10 } }}>
      <AntdApp>
        <Playground />
      </AntdApp>
    </XProvider>
  )
}

export default App

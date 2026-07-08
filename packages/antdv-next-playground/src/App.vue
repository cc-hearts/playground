<script setup lang="ts">
import { createVNode, ref, render } from 'vue'
import { Button, ConfigProvider, Modal, Space, Typography, version } from 'antdv-next'

const componentDialogOpen = ref(false)
const inlineCount = ref(0)
const confirmCount = ref(0)

const openFunctionDialog = () => {
  const current = ++confirmCount.value
  const container = document.createElement('div')
  document.body.appendChild(container)

  const destroy = () => {
    render(null, container)
    container.remove()
  }

  const close = () => {
    const vnode = createVNode(
      Modal,
      {
        open: false,
        title: 'createVNode/render Dialog demo',
        okText: '知道了',
        cancelText: '关闭',
        afterClose: destroy,
        onOk: destroy,
        onCancel: destroy,
      },
      {
        default: () => [
          createVNode('div', { class: 'dialog-content' }, [
            createVNode('p', null, '这个弹窗通过 createVNode() + render() 动态挂到 body。'),
            createVNode('p', null, `第 ${current} 次调用，Dialog 组件不是预先写在模板里的。`),
            createVNode(
              Button,
              {
                type: 'primary',
                onClick: () => {
                  inlineCount.value += 1
                },
              },
              { default: () => 'Dialog 内的 Primary Button' },
            ),
          ]),
        ],
      },
    )

    render(vnode, container)
  }

  const vnode = createVNode(
    Modal,
    {
      open: true,
      title: 'createVNode/render Dialog demo',
      okText: '知道了',
      cancelText: '关闭',
      afterClose: destroy,
      onOk: close,
      onCancel: close,
    },
    {
      default: () => [
        createVNode('div', { class: 'dialog-content' }, [
          createVNode('p', null, '这个弹窗通过 createVNode() + render() 动态挂到 body。'),
          createVNode('p', null, `第 ${current} 次调用，Dialog 组件不是预先写在模板里的。`),
          createVNode(
            Button,
            {
              type: 'primary',
              onClick: () => {
                inlineCount.value += 1
              },
            },
            { default: () => 'Dialog 内的 Primary Button' },
          ),
        ]),
      ],
    },
  )

  render(vnode, container)
}
</script>

<template>
  <ConfigProvider prefix-cls="ep">
    <main class="page">
      <section class="demo-shell">
        <header class="demo-header">
          <Typography.Title :level="2">
            antdv-next Dialog demos
          </Typography.Title>
          <Typography.Paragraph>
            version: {{ version }}
          </Typography.Paragraph>
        </header>

        <div class="demo-grid">
          <section class="demo-card">
            <Typography.Title :level="4">
              1. 函数调用 Dialog
            </Typography.Title>
            <Typography.Paragraph>
              点击按钮后通过 <code>createVNode()</code> 和 <code>render()</code> 动态渲染 Dialog 组件，不需要在模板里预先声明弹窗节点。
            </Typography.Paragraph>

            <Space direction="vertical" :size="12" fill>
              <Button type="primary" @click="openFunctionDialog">
                打开函数式 Dialog
              </Button>
              <Typography.Text type="secondary">
                已调用 {{ confirmCount }} 次
              </Typography.Text>
            </Space>
          </section>

          <section class="demo-card">
            <Typography.Title :level="4">
              2. 普通组件挂载
            </Typography.Title>
            <Typography.Paragraph>
              这里的 Dialog 作为普通组件写在模板里，通过 <code>open</code> 状态控制显示隐藏。
            </Typography.Paragraph>

            <Space direction="vertical" :size="12" fill>
              <Button @click="componentDialogOpen = true">
                打开组件式 Dialog
              </Button>
              <Button ghost @click="inlineCount += 1">
                普通组件区计数 +1
              </Button>
              <Typography.Text>
                当前普通组件区计数：{{ inlineCount }}
              </Typography.Text>
            </Space>

            <Modal
              :open="componentDialogOpen"
              title="普通组件挂载 demo"
              ok-text="确认"
              cancel-text="取消"
              @ok="componentDialogOpen = false"
              @cancel="componentDialogOpen = false"
            >
              <div class="dialog-content">
                <p>这个弹窗已经作为普通组件挂载在当前页面模板里。</p>
                <p>它可以直接读取当前页面状态：inlineCount = {{ inlineCount }}</p>
                <Button type="primary" @click="inlineCount += 1">
                  Dialog 内的 Primary Button
                </Button>
              </div>
            </Modal>
          </section>
        </div>
      </section>
    </main>
  </ConfigProvider>
</template>

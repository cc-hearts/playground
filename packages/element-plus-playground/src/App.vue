<script setup lang="ts">
import { createVNode, ref, render } from 'vue'
import { ElButton, ElConfigProvider, ElDialog, version } from 'element-plus'
import DialogHost from './DialogHost.vue'
import { openDialog } from './dialog-host'

const componentDialogOpen = ref(false)
const inlineCount = ref(0)
const functionCount = ref(0)
const providerFunctionCount = ref(0)

const appNamespace = 'ep'

const openFunctionDialog = () => {
  const current = ++functionCount.value
  openDialog({
    title: 'DialogHost demo',
    description: `第 ${current} 次调用，通过模块级 openDialog() 打开。`,
    count: inlineCount.value,
    onPrimary: () => {
      inlineCount.value += 1
    },
  })
}

const openProviderFunctionDialog = () => {
  const current = ++providerFunctionCount.value
  const container = document.createElement('div')
  document.body.appendChild(container)

  const destroy = () => {
    render(null, container)
    container.remove()
  }

  const mount = (visible: boolean) => {
    const vnode = createVNode(
      ElConfigProvider,
      { namespace: appNamespace },
      {
        default: () => [
          createVNode(
            ElDialog,
            {
              modelValue: visible,
              title: 'Provider wrapper demo',
              appendToBody: true,
              destroyOnClose: true,
              onClosed: destroy,
              'onUpdate:modelValue': (value: boolean) => {
                if (!value) {
                  mount(false)
                }
              },
            },
            {
              default: () => [
                createVNode('div', { class: 'dialog-content' }, [
                  createVNode('p', null, '这个弹窗在创建时直接包了一层 ElConfigProvider。'),
                  createVNode('p', null, `第 ${current} 次调用，namespace = ${appNamespace}`),
                  createVNode(
                    ElButton,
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
              footer: () => [
                createVNode(
                  ElButton,
                  {
                    onClick: () => {
                      mount(false)
                    },
                  },
                  { default: () => '关闭' },
                ),
                createVNode(
                  ElButton,
                  {
                    type: 'primary',
                    onClick: () => {
                      mount(false)
                    },
                  },
                  { default: () => '确认' },
                ),
              ],
            },
          ),
        ],
      },
    )

    render(vnode, container)
  }

  mount(true)
}
</script>

<template>
  <ElConfigProvider :namespace="appNamespace">
    <main class="page">
      <section class="demo-shell">
        <header class="demo-header">
          <h1>Element Plus Dialog demos</h1>
          <p class="meta-text">version: {{ version }}</p>
          <p class="meta-text">页面 provider namespace: <span class="code-text">{{ appNamespace }}</span></p>
        </header>

        <div class="demo-grid">
          <section class="demo-card">
            <h2>1. 函数创建 Dialog</h2>
            <p>点击按钮后调用模块级 <code>openDialog()</code>，由应用树内的 <code>DialogHost</code> 负责实际渲染 <code>ElDialog</code>。</p>

            <div class="demo-actions">
              <ElButton type="primary" @click="openFunctionDialog">
                打开函数式 Dialog
              </ElButton>
              <span class="meta-text">已调用 {{ functionCount }} 次</span>
              <span class="meta-text">函数式 dialog namespace: <span class="code-text">{{ appNamespace }}</span></span>
            </div>
          </section>

          <section class="demo-card">
            <h2>2. 创建时直接包 Provider</h2>
            <p>点击按钮后通过 <code>createVNode()</code> 动态创建一棵独立树，并在最外层直接包 <code>ElConfigProvider namespace="ep"</code>。</p>

            <div class="demo-actions">
              <ElButton type="primary" @click="openProviderFunctionDialog">
                打开 Provider 包裹版 Dialog
              </ElButton>
              <span class="meta-text">已调用 {{ providerFunctionCount }} 次</span>
              <span class="meta-text">独立创建树 namespace: <span class="code-text">{{ appNamespace }}</span></span>
            </div>
          </section>

          <section class="demo-card">
            <h2>3. 普通组件挂载</h2>
            <p>这里的 <code>ElDialog</code> 直接写在模板里，通过页面级 <code>ElConfigProvider</code> 设置 <code>namespace="ep"</code>。</p>

            <div class="demo-actions">
              <ElButton @click="componentDialogOpen = true">
                打开组件式 Dialog
              </ElButton>
              <ElButton plain @click="inlineCount += 1">
                普通组件区计数 +1
              </ElButton>
              <span>当前普通组件区计数：{{ inlineCount }}</span>
              <span class="meta-text">组件式 dialog namespace: <span class="code-text">{{ appNamespace }}</span></span>
            </div>

            <ElDialog
              v-model="componentDialogOpen"
              title="普通组件挂载 demo"
              append-to-body
            >
              <div class="dialog-content">
                <p>这个弹窗已经作为普通组件挂载在当前页面模板里。</p>
                <p>它可以直接读取当前页面状态：inlineCount = {{ inlineCount }}</p>
                <p class="meta-text code-text">namespace = {{ appNamespace }}</p>
                <ElButton type="primary" @click="inlineCount += 1">
                  Dialog 内的 Primary Button
                </ElButton>
              </div>

              <template #footer>
                <ElButton @click="componentDialogOpen = false">关闭</ElButton>
                <ElButton type="primary" @click="componentDialogOpen = false">确认</ElButton>
              </template>
            </ElDialog>
          </section>
        </div>
      </section>
    </main>

    <DialogHost />
  </ElConfigProvider>
</template>

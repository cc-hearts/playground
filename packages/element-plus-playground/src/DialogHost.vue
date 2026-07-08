<script setup lang="ts">
import { computed } from 'vue'
import { ElButton, ElDialog } from 'element-plus'
import { closeDialog, useDialogHostState } from './dialog-host'

const dialogState = useDialogHostState()

const visible = computed({
  get: () => dialogState.value !== null,
  set: (value: boolean) => {
    if (!value) {
      closeDialog()
    }
  },
})

const handlePrimaryClick = () => {
  dialogState.value?.onPrimary?.()
}
</script>

<template>
  <ElDialog
    v-model="visible"
    :title="dialogState?.title ?? ''"
    append-to-body
    destroy-on-close
  >
    <div v-if="dialogState" class="dialog-content">
      <p>这个弹窗由函数 <code>openDialog()</code> 触发，但实际渲染仍然在应用树内部。</p>
      <p>{{ dialogState.description }}</p>
      <p class="meta-text code-text">count = {{ dialogState.count }}</p>
      <ElButton type="primary" @click="handlePrimaryClick">
        Dialog 内的 Primary Button
      </ElButton>
    </div>

    <template #footer>
      <ElButton @click="closeDialog">关闭</ElButton>
      <ElButton type="primary" @click="closeDialog">确认</ElButton>
    </template>
  </ElDialog>
</template>

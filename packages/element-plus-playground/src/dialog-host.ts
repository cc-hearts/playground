import { shallowRef } from 'vue'

export type DialogHostOptions = {
  title: string
  description: string
  count: number
  onPrimary?: () => void
}

const dialogState = shallowRef<DialogHostOptions | null>(null)

export const openDialog = (options: DialogHostOptions) => {
  dialogState.value = options
}

export const closeDialog = () => {
  dialogState.value = null
}

export const useDialogHostState = () => dialogState

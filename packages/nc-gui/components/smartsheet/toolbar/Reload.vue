<script setup lang="ts">
import type { WatchHandle } from 'vue'

const { $e, $state } = useNuxtApp()

const { isPaginationLoading } = storeToRefs(useViewsStore())
const reloadHook = inject(ReloadViewDataHookInj)!

const isReloading = ref(false)

const onClick = () => {
  $e('a:table:reload:navbar')
  // watch first so a very fast reload is still tracked
  const stop: WatchHandle = watch($state.isLoading, (isLoading) => {
    if (!isLoading) {
      isReloading.value = false
      stop?.()
    }
  })
  isReloading.value = true
  reloadHook.trigger()
}

watch(isReloading, () => {
  isPaginationLoading.value = isReloading.value
})
</script>

<template>
  <NcTooltip placement="bottom" hide-on-click>
    <template #title> {{ $t('general.reload') }} </template>

    <NcButton type="text" size="xs" icon-only class="!px-1" data-testid="nc-toolbar-reload-btn" @click="onClick">
      <template #icon>
        <GeneralIcon icon="reload" :class="{ 'animate-spin': isReloading }" />
      </template>
    </NcButton>
  </NcTooltip>
</template>

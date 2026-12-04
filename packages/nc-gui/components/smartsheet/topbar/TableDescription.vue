<script setup lang="ts">
const { $e } = useNuxtApp()

const { activeTable } = storeToRefs(useTablesStore())

const { base, isSharedBase } = storeToRefs(useBase())

const { isUIAllowed } = useRoles()

const description = computed(() => activeTable.value?.description?.trim() ?? '')

const source = computed(() => base.value?.sources?.find((s) => s.id === activeTable.value?.source_id))

const canEdit = computed(
  () =>
    !isSharedBase.value &&
    isUIAllowed('tableDescriptionEdit', {
      roles: base.value?.project_role || base.value?.workspace_role,
      source: source.value,
    }),
)

function openTableDescriptionDialog() {
  if (!activeTable.value?.id) return

  $e('c:table:description')

  const isOpen = ref(true)

  const { close } = useDialog(resolveComponent('DlgTableDescriptionUpdate'), {
    'modelValue': isOpen,
    'tableMeta': activeTable.value,
    'onUpdate:modelValue': closeDialog,
  })

  function closeDialog() {
    isOpen.value = false

    close(1000)
  }
}
</script>

<template>
  <div
    v-if="description"
    class="nc-table-description-strip flex items-start gap-2 px-3 py-2 md:px-4 border-b-1 border-nc-border-gray-medium bg-nc-bg-default"
    data-testid="nc-table-description-strip"
  >
    <div class="flex-1 min-w-0 text-small leading-5 text-nc-content-gray-subtle2 whitespace-pre-wrap break-words">
      {{ description }}
    </div>

    <NcTooltip v-if="canEdit" placement="bottom" class="flex-none">
      <template #title>{{ $t('labels.editTableDescription') }}</template>
      <NcButton
        v-e="['c:table:update-description']"
        type="text"
        size="xsmall"
        class="!text-nc-content-gray-subtle2"
        data-testid="nc-table-description-edit-btn"
        @click="openTableDescriptionDialog"
      >
        <GeneralIcon icon="edit" class="w-3.5 h-3.5" />
      </NcButton>
    </NcTooltip>
  </div>
</template>

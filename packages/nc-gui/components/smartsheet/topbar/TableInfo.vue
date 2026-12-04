<script setup lang="ts">
const { $e } = useNuxtApp()

const { isMobileMode } = useGlobal()

const { activeTable } = storeToRefs(useTablesStore())

const { base, isSharedBase } = storeToRefs(useBase())

const { isUIAllowed } = useRoles()

const description = computed(() => (isMobileMode.value ? '' : activeTable.value?.description?.trim() ?? ''))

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
    class="nc-topbar-table-info flex items-center gap-2 min-w-0 flex-1 select-none"
    :class="{ 'text-base': isMobileMode }"
  >
    <SmartsheetTopbarTableListDropdown v-if="activeTable">
      <template #default="{ isOpen }">
        <div
          class="flex-none min-w-0 rounded-lg h-8 px-2 text-gray-800 font-semibold hover:(bg-gray-100 text-gray-900) flex items-center gap-1 cursor-pointer"
          :class="isMobileMode ? 'max-w-full' : 'max-w-1/3'"
        >
          <LazyGeneralEmojiPicker v-if="isMobileMode" :emoji="activeTable?.meta?.icon" readonly size="xsmall" class="mr-1">
            <template #default>
              <GeneralIcon icon="table" class="min-w-5 !text-gray-700" />
            </template>
          </LazyGeneralEmojiPicker>

          <NcTooltip class="truncate nc-active-table-title max-w-full !leading-5" show-on-truncate-only :disabled="isOpen">
            <template #title>
              {{ activeTable?.title }}
            </template>
            <span
              class="text-ellipsis"
              :style="{
                wordBreak: 'keep-all',
                whiteSpace: 'nowrap',
                display: 'inline',
              }"
            >
              {{ activeTable?.title }}
            </span>
          </NcTooltip>
          <GeneralIcon
            icon="chevronDown"
            class="!text-current opacity-70 flex-none transform transition-transform duration-25 w-3.5 h-3.5"
            :class="{ '!rotate-180': isOpen }"
          />
        </div>
      </template>
    </SmartsheetTopbarTableListDropdown>

    <template v-if="description">
      <div class="nc-topbar-table-info-divider flex-none self-stretch w-px my-1.5 bg-nc-border-gray-medium" />

      <div
        class="flex-1 min-w-0 text-small leading-4 text-nc-content-gray-subtle2 whitespace-pre-wrap break-words"
        data-testid="nc-topbar-table-description"
      >
        {{ description }}
      </div>

      <NcTooltip v-if="canEdit" placement="bottom" class="flex-none">
        <template #title>{{ $t('labels.editTableDescription') }}</template>
        <NcButton
          v-e="['c:table:update-description']"
          type="text"
          size="xsmall"
          class="!text-nc-content-gray-subtle2"
          data-testid="nc-topbar-table-description-edit-btn"
          @click="openTableDescriptionDialog"
        >
          <GeneralIcon icon="edit" class="w-3.5 h-3.5" />
        </NcButton>
      </NcTooltip>
    </template>
  </div>
</template>

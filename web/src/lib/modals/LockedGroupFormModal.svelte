<script lang="ts">
  import type { LockedGroupResponseDto } from '@immich/sdk';
  import { Field, FormModal, Input } from '@immich/ui';
  import { mdiFolderLockOutline } from '@mdi/js';
  import { t } from 'svelte-i18n';
  import { handleCreateLockedGroup, handleUpdateLockedGroup } from '#lib/services/locked-group.service.ts';

  type Props = {
    group?: LockedGroupResponseDto;
    onClose: (group?: LockedGroupResponseDto) => void;
  };

  let { group, onClose }: Props = $props();

  let name = $state(group?.name ?? '');
  let input = $state<HTMLInputElement | null>(null);
  const disabled = $derived(name.trim().length === 0);

  const keepFocusOnName = (event: Event) => {
    event.preventDefault();
    input?.focus();
  };

  $effect(() => {
    if (!input) {
      return;
    }
    input.focus();
    const timer = setTimeout(() => input?.focus(), 50);
    return () => clearTimeout(timer);
  });

  const onSubmit = async () => {
    const trimmed = name.trim();
    const result = group ? await handleUpdateLockedGroup(group.id, trimmed) : await handleCreateLockedGroup(trimmed);
    if (result) {
      onClose(result);
    }
  };
</script>

<FormModal
  size="small"
  title={group ? $t('edit_locked_group') : $t('create_locked_group')}
  submitText={group ? $t('save') : $t('create')}
  icon={mdiFolderLockOutline}
  {disabled}
  {onClose}
  onOpenAutoFocus={keepFocusOnName}
  {onSubmit}
>
  <Field label={$t('name')}>
    <Input bind:ref={input} bind:value={name} maxlength={100} />
  </Field>
</FormModal>

<script lang="ts">
  import { lockedGroupManager } from '#lib/managers/locked-group-manager.svelte.ts';
  import LockedGroupFormModal from '#lib/modals/LockedGroupFormModal.svelte';
  import { Route } from '#lib/route.ts';
  import { Button, Text, modalManager } from '@immich/ui';
  import { mdiFolderLockOutline, mdiPlus } from '@mdi/js';
  import { t } from 'svelte-i18n';

  const groups = $derived(lockedGroupManager.groups);
</script>

<section class="flex flex-col gap-3 px-4 pt-2 pb-3">
  <div class="flex flex-wrap items-center gap-2">
    <Text fontWeight="medium">{$t('locked_groups')}</Text>
    {#each groups as group (group.id)}
      <Button
        href={Route.lockedGroup({ id: group.id })}
        size="small"
        variant="outline"
        color="secondary"
        leadingIcon={mdiFolderLockOutline}
      >
        {group.name} ({group.assetCount})
      </Button>
    {/each}
    <Button
      size="small"
      variant="ghost"
      leadingIcon={mdiPlus}
      onclick={() => modalManager.show(LockedGroupFormModal, {})}
    >
      {$t('new_locked_group')}
    </Button>
  </div>
  {#if groups.length === 0}
    <Text size="small" color="muted">{$t('no_locked_groups')}</Text>
  {/if}
</section>

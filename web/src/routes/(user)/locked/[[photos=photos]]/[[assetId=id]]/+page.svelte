<script lang="ts">
  import ActionMenuItem from '#lib/components/ActionMenuItem.svelte';
  import OnEvents from '#lib/components/OnEvents.svelte';
  import UserPageLayout from '#lib/components/layouts/UserPageLayout.svelte';
  import LockedGroupsBar from '#lib/components/locked/LockedGroupsBar.svelte';
  import EmptyPlaceholder from '#lib/components/shared-components/EmptyPlaceholder.svelte';
  import ButtonContextMenu from '#lib/components/shared-components/context-menu/ButtonContextMenu.svelte';
  import AssetSelectControlBar from '#lib/components/timeline/AssetSelectControlBar.svelte';
  import Timeline from '#lib/components/timeline/Timeline.svelte';
  import AddToLockedGroupAction from '#lib/components/timeline/actions/AddToLockedGroupAction.svelte';
  import DeleteAssetsAction from '#lib/components/timeline/actions/DeleteAssetsAction.svelte';
  import DownloadAction from '#lib/components/timeline/actions/DownloadAction.svelte';
  import SelectAllAction from '#lib/components/timeline/actions/SelectAllAction.svelte';
  import SetVisibilityAction from '#lib/components/timeline/actions/SetVisibilityAction.svelte';
  import { assetMultiSelectManager } from '#lib/managers/asset-multi-select-manager.svelte.ts';
  import { lockedGroupManager } from '#lib/managers/locked-group-manager.svelte.ts';
  import { TimelineManager } from '#lib/managers/timeline-manager/timeline-manager.svelte.ts';
  import { Route } from '#lib/route.ts';
  import { getAssetBulkActions } from '#lib/services/asset.service.ts';
  import { getUserActions } from '#lib/services/user.service.ts';
  import { AssetVisibility } from '@immich/sdk';
  import { Button } from '@immich/ui';
  import { mdiDotsVertical, mdiFilterOutline, mdiFilterRemoveOutline } from '@mdi/js';
  import { t } from 'svelte-i18n';
  import { goto } from '$app/navigation';
  import type { PageData } from './$types';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  let timelineManager = $state<TimelineManager>() as TimelineManager;
  const ungroupedOnly = $derived(lockedGroupManager.groups.length > 0 && lockedGroupManager.ungroupedOnly);
  const options = $derived(
    ungroupedOnly
      ? { visibility: AssetVisibility.Locked, isInLockedGroup: false }
      : { visibility: AssetVisibility.Locked },
  );

  const handleAddedToGroup = (assetIds: string[]) => {
    assetMultiSelectManager.clear();
    if (ungroupedOnly) {
      timelineManager.removeAssets(assetIds);
    }
  };

  const handleMoveOffLockedFolder = (assetIds: string[]) => {
    assetMultiSelectManager.clear();
    timelineManager.removeAssets(assetIds);
  };

  const { LockSession } = $derived(getUserActions($t));

  const onSessionLocked = async () => {
    await goto(Route.photos());
  };
</script>

<OnEvents {onSessionLocked} />

<UserPageLayout
  title={data.meta.title}
  actions={[LockSession]}
  hideNavbar={assetMultiSelectManager.selectionActive}
  scrollbar={false}
>
  {#snippet buttons()}
    {#if lockedGroupManager.groups.length > 0}
      <Button
        variant="ghost"
        size="small"
        color="primary"
        leadingIcon={ungroupedOnly ? mdiFilterOutline : mdiFilterRemoveOutline}
        onclick={() => (lockedGroupManager.ungroupedOnly = !lockedGroupManager.ungroupedOnly)}
      >
        {ungroupedOnly ? $t('ungrouped') : $t('all')}
      </Button>
    {/if}
  {/snippet}
  <Timeline enableRouting={true} bind:timelineManager {options} assetInteraction={assetMultiSelectManager}>
    <LockedGroupsBar />
    {#snippet empty()}
      <EmptyPlaceholder text={$t('no_locked_photos_message')} title={$t('nothing_here_yet')} class="mx-auto mt-10" />
    {/snippet}
  </Timeline>
</UserPageLayout>

<!-- Multi-selection mode app bar -->
{#if assetMultiSelectManager.selectionActive}
  <AssetSelectControlBar>
    {const Actions = $derived(getAssetBulkActions($t))}
    <SelectAllAction withText {timelineManager} assetInteraction={assetMultiSelectManager} />
    <AddToLockedGroupAction onAdded={handleAddedToGroup} />
    <SetVisibilityAction unlock onVisibilitySet={handleMoveOffLockedFolder} />
    <ButtonContextMenu icon={mdiDotsVertical} title={$t('menu')}>
      <DownloadAction menuItem />
      <ActionMenuItem action={Actions.ChangeDate} />
      <ActionMenuItem action={Actions.ChangeLocation} />
      <DeleteAssetsAction menuItem force onAssetDelete={(assetIds) => timelineManager.removeAssets(assetIds)} />
    </ButtonContextMenu>
  </AssetSelectControlBar>
{/if}

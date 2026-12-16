import { PersistedLocalStorage } from '#lib/utils/persisted.ts';
import { getLockedGroups, type LockedGroupResponseDto } from '@immich/sdk';

class LockedGroupManager {
  groups = $state<LockedGroupResponseDto[]>([]);
  #ungroupedOnly = new PersistedLocalStorage<boolean>('locked-ungrouped-only', false);

  get ungroupedOnly() {
    return this.#ungroupedOnly.current;
  }

  set ungroupedOnly(value: boolean) {
    this.#ungroupedOnly.current = value;
  }

  async refresh() {
    this.groups = await getLockedGroups();
  }

  get(id: string) {
    return this.groups.find((group) => group.id === id);
  }
}

export const lockedGroupManager = new LockedGroupManager();

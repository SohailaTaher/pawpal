import { toISODateTime } from '../entities/dates';
import type { LostFoundReport } from '../entities/types';
import { newId, type DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createCommunityRepository(ds: DataSource) {
  return {
    reports: (): LostFoundReport[] =>
      [...ds.snapshot().reports].sort((a, b) => b.reportedAt.localeCompare(a.reportedAt)),
    report: (id: string) => ds.snapshot().reports.find((r) => r.id === id),
    create(input: Omit<LostFoundReport, 'id' | 'reportedAt' | 'resolved' | 'isMine'>): LostFoundReport {
      const item: LostFoundReport = {
        ...input,
        id: newId('lf'),
        reportedAt: toISODateTime(new Date()),
        resolved: false,
        isMine: true,
      };
      ds.upsert('reports', item);
      return item;
    },
    setResolved(id: string, resolved: boolean) {
      const r = ds.snapshot().reports.find((x) => x.id === id);
      if (r) ds.upsert('reports', { ...r, resolved });
    },
    remove: (id: string) => ds.remove('reports', id),
  };
}

export const communityRepository = createCommunityRepository(dataSource);

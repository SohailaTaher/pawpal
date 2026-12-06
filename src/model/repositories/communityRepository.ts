/**
 * MODEL: lost & found reports, stored in Supabase (table lost_found_reports).
 * Every signed-in user can read all reports; only the author can change or delete theirs (RLS).
 */
import type { LostFoundReport } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import { reportToRow, rowToReport } from '../datasource/rowMappers';
import { supabase } from '../datasource/supabaseClient';
import { requireUserId } from '../datasource/userDataSync';

export type ReportInput = Omit<LostFoundReport, 'id' | 'reportedAt' | 'resolved' | 'isMine'>;

export function createCommunityRepository(ds: DataSource, db = supabase) {
  return {
    reports: (): LostFoundReport[] => [...ds.snapshot().reports].sort((a, b) => b.reportedAt.localeCompare(a.reportedAt)),
    report: (id: string) => ds.snapshot().reports.find((r) => r.id === id),

    async create(input: ReportInput): Promise<LostFoundReport> {
      const userId = await requireUserId();
      const { data, error } = await db.from('lost_found_reports').insert(reportToRow(input, userId)).select().single();
      if (error) throw error;
      const item = rowToReport(data, userId);
      ds.upsert('reports', item);
      return item;
    },

    async setResolved(id: string, resolved: boolean): Promise<void> {
      const { error } = await db.from('lost_found_reports').update({ resolved }).eq('id', id);
      if (error) throw error;
      const r = ds.snapshot().reports.find((x) => x.id === id);
      if (r) ds.upsert('reports', { ...r, resolved });
    },

    async remove(id: string): Promise<void> {
      const { error } = await db.from('lost_found_reports').delete().eq('id', id);
      if (error) throw error;
      ds.remove('reports', id);
    },
  };
}

export const communityRepository = createCommunityRepository(dataSource);

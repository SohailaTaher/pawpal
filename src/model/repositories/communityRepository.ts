/**
 * MODEL: lost & found reports, stored in Supabase (table lost_found_reports).
 * Every signed-in user can read all reports; only the author can change or delete theirs (RLS).
 */
import { photoStoragePath, storagePathFromUrl, type PickedPhoto } from '../entities/photos';
import type { LostFoundReport } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import { reportToRow, rowToReport } from '../datasource/rowMappers';
import { supabase } from '../datasource/supabaseClient';
import { requireUserId } from '../datasource/userDataSync';

export type ReportInput = Omit<LostFoundReport, 'id' | 'reportedAt' | 'resolved' | 'isMine'>;

const PHOTO_BUCKET = 'report-photos';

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

    /** Uploads a photo for the user's own report to Supabase Storage and saves its public URL. */
    async uploadPhoto(reportId: string, photo: PickedPhoto): Promise<LostFoundReport> {
      const userId = await requireUserId();
      const report = ds.snapshot().reports.find((r) => r.id === reportId);
      if (!report) throw { code: 'PGRST116' };

      // React Native cannot upload a local file URI directly, so read it as bytes first.
      let body: ArrayBuffer;
      try {
        body = await (await fetch(photo.uri)).arrayBuffer();
      } catch {
        throw new Error('Could not read the photo from this device.');
      }
      const contentType = photo.mimeType ?? 'image/jpeg';
      const path = photoStoragePath(userId, reportId, contentType);
      const { error: uploadError } = await db.storage.from(PHOTO_BUCKET).upload(path, body, { contentType, upsert: false });
      if (uploadError) throw uploadError;

      const photoUrl = db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      const { error } = await db.from('lost_found_reports').update({ photo_url: photoUrl }).eq('id', reportId);
      if (error) {
        await db.storage.from(PHOTO_BUCKET).remove([path]); // do not leave an unused file behind
        throw error;
      }
      const updated = { ...report, photoUrl };
      ds.upsert('reports', updated);
      const oldPath = storagePathFromUrl(report.photoUrl, PHOTO_BUCKET);
      if (oldPath) db.storage.from(PHOTO_BUCKET).remove([oldPath]).catch(() => undefined);
      return updated;
    },

    async remove(id: string): Promise<void> {
      const photoPath = storagePathFromUrl(ds.snapshot().reports.find((r) => r.id === id)?.photoUrl, PHOTO_BUCKET);
      const { error } = await db.from('lost_found_reports').delete().eq('id', id);
      if (error) throw error;
      ds.remove('reports', id);
      if (photoPath) db.storage.from(PHOTO_BUCKET).remove([photoPath]).catch(() => undefined);
    },
  };
}

export const communityRepository = createCommunityRepository(dataSource);

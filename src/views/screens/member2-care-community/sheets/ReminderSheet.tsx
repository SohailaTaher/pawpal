// Placeholder until Member 2 (care & community) adds the reminder form sheet.
import { useEffect } from 'react';
import type { CareCategory } from '@/model/entities/types';
import { notify } from '@/views/components/confirm';

export function ReminderSheet({ onClose }: { id?: string; petId?: string; category?: CareCategory; onClose: () => void }) {
  useEffect(() => {
    notify('Coming soon', 'Reminders are being added by Member 2.');
    onClose();
  }, [onClose]);
  return null;
}

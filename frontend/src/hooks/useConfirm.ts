import { useCallback } from 'react';
import { useModal } from '@/components/common/ModalManager';
import { toast } from 'sonner';

export const useConfirm = () => {
  const { openModal } = useModal();

  const confirmDelete = useCallback((
    title: string,
    description: string,
    onConfirm: () => Promise<void> | void,
    options?: {
      confirmText?: string;
      cancelText?: string;
    }
  ) => {
    return new Promise<boolean>((resolve) => {
      openModal({
        type: 'delete',
        title,
        description,
        confirmText: options?.confirmText || 'Delete',
        cancelText: options?.cancelText || 'Cancel',
        onConfirm: async () => {
          try {
            await onConfirm();
            resolve(true);
          } catch (error) {
            resolve(false);
            throw error;
          }
        }
      });
    });
  }, [openModal]);

  const confirmAction = useCallback((
    title: string,
    description: string,
    onConfirm: () => Promise<void> | void,
    options?: {
      confirmText?: string;
      cancelText?: string;
    }
  ) => {
    return new Promise<boolean>((resolve) => {
      openModal({
        type: 'confirm',
        title,
        description,
        confirmText: options?.confirmText || 'Confirm',
        cancelText: options?.cancelText || 'Cancel',
        onConfirm: async () => {
          try {
            await onConfirm();
            resolve(true);
          } catch (error) {
            resolve(false);
            throw error;
          }
        }
      });
    });
  }, [openModal]);

  return { confirmDelete, confirmAction };
};

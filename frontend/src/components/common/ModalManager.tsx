import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

type ModalType = 'delete' | 'confirm' | 'custom' | 'form';

interface ModalConfig {
  type: ModalType;
  title: string;
  description?: string;
  content?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => Promise<void> | void;
  isLoading?: boolean;
  showCancel?: boolean;
}

interface ModalContextType {
  openModal: (config: ModalConfig) => void;
  closeModal: () => void;
  isOpen: boolean;
  config: ModalConfig | null;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within ModalProvider');
  }
  return context;
};

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ModalConfig | null>(null);

  const openModal = (newConfig: ModalConfig) => {
    setConfig(newConfig);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setTimeout(() => setConfig(null), 300); // Delay for animation
  };

  const handleConfirm = async () => {
    if (config?.onConfirm) {
      await config.onConfirm();
      if (!config?.isLoading) {
        closeModal();
      }
    }
  };

  const renderModal = () => {
    if (!config) return null;

    switch (config.type) {
      case 'delete':
      case 'confirm':
        return (
          <AlertDialog open={isOpen} onOpenChange={closeModal}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  {config.type === 'delete' && <span className="text-destructive">⚠️</span>}
                  {config.title}
                </AlertDialogTitle>
                {config.description && (
                  <AlertDialogDescription>{config.description}</AlertDialogDescription>
                )}
              </AlertDialogHeader>
              <AlertDialogFooter>
                {config.showCancel !== false && (
                  <AlertDialogCancel disabled={config.isLoading}>
                    {config.cancelText || 'Cancel'}
                  </AlertDialogCancel>
                )}
                <AlertDialogAction
                  onClick={handleConfirm}
                  disabled={config.isLoading}
                  className={config.type === 'delete' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}
                >
                  {config.isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {config.confirmText || 'Confirm'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );

      case 'custom':
      case 'form':
        return (
          <Dialog open={isOpen} onOpenChange={closeModal}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{config.title}</DialogTitle>
              </DialogHeader>
              {config.content}
            </DialogContent>
          </Dialog>
        );

      default:
        return null;
    }
  };

  return (
    <ModalContext.Provider value={{ openModal, closeModal, isOpen, config }}>
      {children}
      {renderModal()}
    </ModalContext.Provider>
  );
};

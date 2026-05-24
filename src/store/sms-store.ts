import { create } from 'zustand';

interface SmsStoreState {
  archivedThreads: string[]; // List of sender addresses that are archived
  readOverrides: Record<string, boolean>; // Map of messageId -> read status override
  archiveThread: (address: string) => void;
  unarchiveThread: (address: string) => void;
  toggleReadOverride: (messageId: string, currentStatus: boolean) => void;
  setReadOverride: (messageId: string, isRead: boolean) => void;
}

export const useSmsStore = create<SmsStoreState>(set => ({
  archivedThreads: [],
  readOverrides: {},
  archiveThread: address =>
    set(state => ({
      archivedThreads: state.archivedThreads.includes(address)
        ? state.archivedThreads
        : [...state.archivedThreads, address],
    })),
  unarchiveThread: address =>
    set(state => ({
      archivedThreads: state.archivedThreads.filter(a => a !== address),
    })),
  toggleReadOverride: (messageId, currentStatus) =>
    set(state => {
      const currentOverride = state.readOverrides[messageId];
      const nextVal = currentOverride !== undefined ? !currentOverride : !currentStatus;
      return {
        readOverrides: {
          ...state.readOverrides,
          [messageId]: nextVal,
        },
      };
    }),
  setReadOverride: (messageId, isRead) =>
    set(state => ({
      readOverrides: {
        ...state.readOverrides,
        [messageId]: isRead,
      },
    })),
}));

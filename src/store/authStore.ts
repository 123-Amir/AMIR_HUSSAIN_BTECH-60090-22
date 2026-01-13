import { create } from 'zustand';
import * as api from '../api';

interface AuthState {
  token: string | null;
  user: { id: number; email: string; name?: string } | null;
  loading: boolean;
  loadFromStorage: () => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  loading: false,
  loadFromStorage: async () => {
    set({ loading: true });
    const t = api.getSavedToken();
    if (!t) {
      set({ loading: false });
      return;
    }
    set({ token: t });
    try {
      const user = await api.me();
      set({ user, loading: false });
    } catch (err) {
      api.setToken(null);
      set({ token: null, user: null, loading: false });
    }
  },
  signup: async (email, password, name) => {
    set({ loading: true });
    try {
      const res: any = await api.signup(email, password, name);
      if (res.token) {
        api.setToken(res.token);
        set({ token: res.token, user: res.user });
        // load remote tasks
        import('../store/kanbanStore').then(({ useKanbanStore }) => useKanbanStore.getState().loadFromServer());
      }
    } finally {
      set({ loading: false });
    }
  },
  login: async (email, password) => {
    set({ loading: true });
    try {
      const res: any = await api.login(email, password);
      if (res.token) {
        api.setToken(res.token);
        set({ token: res.token, user: res.user });
        // load remote tasks
        import('../store/kanbanStore').then(({ useKanbanStore }) => useKanbanStore.getState().loadFromServer());
      }
    } finally {
      set({ loading: false });
    }
  },
  logout: () => {
    api.setToken(null);
    set({ token: null, user: null });
  }
}));

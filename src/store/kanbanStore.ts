import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Project, Task, ColumnId } from '../types';

interface KanbanState {
  projects: Project[];
  currentProjectId: string | null;
  darkMode: boolean;
  addProject: (name: string) => void;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  selectProject: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  editTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, toColumn: ColumnId) => void;
  toggleDarkMode: () => void;
  loadFromServer: () => Promise<void> | void;
}

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set, get) => ({
      projects: [{
        id: 'demo',
        name: 'Demo Project',
        tasks: [{
          id: '1',
          title: 'Welcome to Kanban!',
          columnId: 'todo',
          createdAt: new Date().toISOString()
        }]
      }],
      currentProjectId: 'demo',
      darkMode: false,
      addProject: (name) => set((state) => ({
        projects: [...state.projects, {
          id: crypto.randomUUID(),
          name,
          tasks: []
        }]
      })),
      renameProject: (id, name) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, name } : p
        )
      })),
      deleteProject: (id) => set((state) => {
        const projects = state.projects.filter(p => p.id !== id);
        return {
          projects,
          currentProjectId: projects.length ? projects[0].id : null
        };
      }),
      selectProject: (id) => set({ currentProjectId: id }),
      addTask: (task) => set((state) => {
        // local optimistic add. If user is authenticated, background sync to server will occur
        const tempId = crypto.randomUUID();
        const newTask = { ...task, id: tempId, createdAt: new Date().toISOString() } as any;
        const newProjects = state.projects.map(p => 
          p.id === state.currentProjectId ? { ...p, tasks: [...p.tasks, newTask] } : p
        );
        // background sync
        import('../store/authStore').then(({ useAuthStore }) => {
          const token = useAuthStore.getState().token;
          if (!token) return;
          // lazy import api so it's not circular
          import('../api').then(api => {
            // determine status based on columnId if present
        const payload: any = { title: newTask.title, description: newTask.description, dueDate: newTask.dueDate };
        if (newTask.columnId) payload.status = newTask.columnId === 'inProgress' ? 'IN_PROGRESS' : newTask.columnId === 'done' ? 'COMPLETED' : 'PENDING';
        api.createTask(payload)
              .then((created: any) => {
                // replace tempId with server id
                const s = useKanbanStore.getState();
                useKanbanStore.setState({ projects: s.projects.map(p => {
                  if (p.id !== s.currentProjectId) return p;
                  return { ...p, tasks: p.tasks.map(t => t.id === tempId ? { ...created, id: String(created.id), columnId: payload.status === 'IN_PROGRESS' ? 'inProgress' : payload.status === 'COMPLETED' ? 'done' : 'todo' } : t) };
                }) });
              })
              .catch(() => { /* ignore sync errors for now */ });
          });
        });

        return { projects: newProjects };
      }),
      editTask: (taskId, updates) => {
        set((state) => ({
          projects: state.projects.map(p => 
            p.id === state.currentProjectId ? {
              ...p,
              tasks: p.tasks.map(t => 
                t.id === taskId ? { ...t, ...updates } : t
              )
            } : p
          )
        }));
        // background sync
        import('../store/authStore').then(({ useAuthStore }) => {
          const token = useAuthStore.getState().token;
          if (!token) return;
          import('../api').then(api => {
            const s = get();
            // find task by id
            let t: any = null;
            for (const p of s.projects) {
              t = p.tasks.find((x: any) => x.id === taskId);
              if (t) break;
            }
            if (!t) return;
            const serverId = Number(t.id) || t.id;
            api.updateTask(serverId, updates).catch(() => {});
          });
        });
      },
      deleteTask: (taskId) => {
        set((state) => ({
          projects: state.projects.map(p => 
            p.id === state.currentProjectId ? {
              ...p,
              tasks: p.tasks.filter(t => t.id !== taskId)
            } : p
          )
        }));
        // background delete
        import('../store/authStore').then(({ useAuthStore }) => {
          const token = useAuthStore.getState().token;
          if (!token) return;
          import('../api').then(api => {
            const s = get();
            let t: any = null;
            for (const p of s.projects) {
              t = p.tasks.find((x: any) => x.id === taskId);
              if (t) break;
            }
            if (!t) return;
            const serverId = Number(t.id) || t.id;
            api.deleteTask(serverId).catch(() => {});
          });
        });
      },
      moveTask: (taskId, toColumn) => {
        set((state) => ({
          projects: state.projects.map(p => 
            p.id === state.currentProjectId ? {
              ...p,
              tasks: p.tasks.map(t => 
                t.id === taskId ? { ...t, columnId: toColumn } : t
              )
            } : p
          )
        }));
        // background sync: update task status on server
        import('../store/authStore').then(({ useAuthStore }) => {
          const token = useAuthStore.getState().token;
          if (!token) return;
          import('../api').then(api => {
            const s = get();
            let t: any = null;
            for (const p of s.projects) {
              t = p.tasks.find((x: any) => x.id === taskId);
              if (t) break;
            }
            if (!t) return;
            const serverId = Number(t.id) || t.id;
            const status = toColumn === 'inProgress' ? 'IN_PROGRESS' : toColumn === 'done' ? 'COMPLETED' : 'PENDING';
            api.updateTask(serverId, { status }).catch(() => {});
          });
        });
      },
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      // load tasks from server for current user (if authenticated)
      loadFromServer: async () => {
        import('../store/authStore').then(({ useAuthStore }) => {
          const token = useAuthStore.getState().token;
          if (!token) return;
          import('../api').then(async (api) => {
            try {
              const tasks: any[] = await api.getTasks();
              // map server statuses to column ids
              const mapped = tasks.map(t => ({
                ...t,
                id: String(t.id),
                columnId: t.status === 'IN_PROGRESS' ? 'inProgress' : t.status === 'COMPLETED' ? 'done' : 'todo'
              }));
              // place all tasks into current project (simple approach)
              set((state) => ({
                projects: state.projects.map(p => p.id === state.currentProjectId ? { ...p, tasks: mapped } : p)
              }));
            } catch (err) {
              // ignore
            }
          });
        });
      },
    }),
    { name: 'kanban-store' }
  )
);


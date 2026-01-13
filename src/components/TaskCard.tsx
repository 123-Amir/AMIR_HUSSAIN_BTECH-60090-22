import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FiEdit, FiTrash } from 'react-icons/fi';
import { useKanbanStore } from '../store/kanbanStore';

export default function TaskCard({ task, isDragging = false }: { task: any; isDragging?: boolean }) {
  const { deleteTask } = useKanbanStore();
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id, data: { task } });
  
  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1
  };

  const shortDesc = task.description ? (task.description.length > 120 ? task.description.slice(0, 117) + '...' : task.description) : '';
  const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-gray-600 p-4 rounded shadow hover:shadow-lg transition-shadow"
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start">
        <h4 className="font-medium">{task.title}</h4>
        <div className="flex gap-2">
          <button
            className="text-blue-500 hover:text-blue-700"
            onClick={(e) => {
              e.stopPropagation();
              const title = prompt('Title:', task.title);
              if (title === null) return;
              const description = prompt('Description:', task.description || '');
              if (description === null) return;
              const dueDate = prompt('Due date (YYYY-MM-DD):', task.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : '');
              if (dueDate === null) return;
              const updates: any = { title, description };
              updates.dueDate = dueDate ? new Date(dueDate).toISOString() : null;
              // call store editTask
              import('../store/kanbanStore').then(({ useKanbanStore }) => useKanbanStore.getState().editTask(task.id, updates));
            }}
          >
            <FiEdit />
          </button>
          <button
            className="text-red-500 hover:text-red-700"
            onClick={(e) => {
              e.stopPropagation();
              deleteTask(task.id);
            }}
          >
            <FiTrash />
          </button>
        </div>
      </div>
      {shortDesc && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{shortDesc}</p>}
      {due && <div className="mt-2 text-xs text-gray-500">Due: {due}</div>}
    </div>
  );
}


import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import TaskCard from './TaskCard';
import { FiPlus } from 'react-icons/fi';
import { useKanbanStore } from '../store/kanbanStore';
import { ColumnId } from '../types';

interface Props {
  id: ColumnId;
  title: string;
  tasks: any[];
}

export default function Column({ id, title, tasks }: Props) {
  const { addTask } = useKanbanStore();
  useKanbanStore; // keep TS happy
  const { setNodeRef: setDroppable, isOver } = useDroppable({ id: `column-${id}`, data: { columnId: id } });
  const { setNodeRef, attributes, listeners, transform, transition } = useSortable({ id });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform)
  };

  return (
    <div
      ref={setDroppable}
      className={`bg-white dark:bg-gray-700 rounded-lg p-4 shadow ${isOver ? 'ring-2 ring-blue-300' : ''}`}
    >
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="space-y-2">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
      <button
        className="mt-4 w-full flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        onClick={() => {
          if (!require('../store/authStore').useAuthStore.getState().token) {
            alert('Please login to add tasks');
            return;
          }
          const title = prompt('Task title:');
          if (title) addTask({ title, columnId: id });
        }}
      >
        <FiPlus /> Add Task
      </button>
    </div>
  );
}

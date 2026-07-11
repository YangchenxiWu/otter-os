import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { MissionTask } from '../types';

const DEFAULT_MISSION = 'Recover from fieldwork, protect ATP, do not open three new repos.';
const DEFAULT_TASKS: MissionTask[] = [
  { id: '1', text: 'Drink water', completed: false },
  { id: '2', text: 'Eat properly', completed: false },
  { id: '3', text: 'Confirm Polar data saved', completed: false },
  { id: '4', text: 'Do not reopen CV v6', completed: false },
  { id: '5', text: 'Do not start a new runtime architecture after midnight', completed: false },
  { id: '6', text: 'Sleep before biological runtime collapses', completed: false },
];

export function DailyMission() {
  const [mission, setMission] = useLocalStorage('otteros-mission', DEFAULT_MISSION);
  const [tasks, setTasks] = useLocalStorage<MissionTask[]>('otteros-tasks', DEFAULT_TASKS);
  const [editingMission, setEditingMission] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const addTask = () => {
    if (!newTaskText.trim()) return;
    setTasks((prev) => [...prev, { id: Date.now().toString(), text: newTaskText.trim(), completed: false }]);
    setNewTaskText('');
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const completed = tasks.filter((t) => t.completed).length;

  return (
    <section>
      <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-3">
        Daily Mission
      </h2>

      <div className="card-panel p-4 space-y-3">
        {/* Mission statement */}
        {editingMission ? (
          <input type="text" value={mission}
            onChange={(e) => setMission(e.target.value)}
            onBlur={() => setEditingMission(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingMission(false)}
            className="w-full bg-otter-700/40 border-0 rounded-lg px-2.5 py-1.5 text-[13px] text-shell-400 font-medium italic focus:outline-none focus:ring-1 focus:ring-river-400/25" autoFocus />
        ) : (
          <p onClick={() => setEditingMission(true)}
            className="text-[13px] text-shell-400 italic cursor-pointer hover:text-shell-300 transition-colors font-medium leading-relaxed">
            {mission}
          </p>
        )}

        {/* Progress */}
        <div className="flex items-center gap-2">
          <progress className="flex-1" value={tasks.length > 0 ? (completed / tasks.length) * 100 : 0} max={100} />
          <span className="text-[11px] text-cream-dim font-medium">{completed}/{tasks.length}</span>
        </div>

        {/* Task list */}
        <div className="space-y-0.5">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-2.5 group py-1">
              <button onClick={() => toggleTask(task.id)}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                  task.completed ? 'bg-kelp-400/12 border-kelp-400/30' : 'border-shell-400/10 hover:border-shell-400/25'
                }`}>
                {task.completed && (
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="#8ab493" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
              <span className={`text-[13px] flex-1 font-medium leading-relaxed ${
                task.completed ? 'text-cream-dim/40 line-through' : 'text-cream/80'
              }`}>
                {task.text}
              </span>
              <button onClick={() => removeTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 text-cream-dim/20 hover:text-coral-400 transition-all">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>

        {/* Add task */}
        <div className="flex gap-2">
          <input type="text" value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Add task…"
            className="flex-1 bg-otter-700/30 border-0 rounded-lg px-3 py-1.5 text-[12px] text-cream-muted placeholder:text-cream-dim/25 focus:outline-none focus:ring-1 focus:ring-river-400/20" />
          <button onClick={addTask} disabled={!newTaskText.trim()}
            className="p-1.5 bg-river-400/8 rounded-lg text-river-400 hover:bg-river-400/15 transition-colors disabled:opacity-20 disabled:cursor-not-allowed">
            <Plus size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}

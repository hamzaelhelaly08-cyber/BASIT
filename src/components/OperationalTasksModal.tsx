import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Calendar,
  AlertTriangle,
  ClipboardList,
  Database,
} from 'lucide-react';

export interface LocalTaskItem {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  updatedAt: string;
}

const LOCAL_STORAGE_KEY = 'baset_catering_operational_tasks_v1';

const DEFAULT_LOCAL_TASKS: LocalTaskItem[] = [
  {
    id: 'task-1',
    title: 'توريد وجبات مطبخ بيت العيلة (15 صنف مسعر ومختوم)',
    notes: 'التسليم في تمام الساعة 1:30 ظهراً — تعبئة حرارية معقمة مع فواتير ضريبية معتمدة لشركات الإعاشة.',
    status: 'needsAction',
    due: new Date(Date.now() + 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'مطابقة فواتير الإعاشة الشهرية ومؤشرات الوفورات المالية',
    notes: 'مراجعة نسب الهدر و10 مؤشرات حقيقية لحسابات التكلفة والوفورات الموثقة للعميل.',
    status: 'needsAction',
    due: new Date(Date.now() + 172800000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    title: 'تجهيز وتوزيع كراتين العائلة الغذائية ومستلزمات التموين',
    notes: 'فحص التعبئة ومطابقة عدد الطرود لخط السير مع تسليم إيصالات الاستلام الرقمية.',
    status: 'completed',
    due: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-4',
    title: 'متابعة توريدات كبدة الجمل وأطباق الكترنج والوجبات الساخنة',
    notes: 'فحص الجودة ودرجة الحرارة لسيارات النقل المبردة قبل خروجها للمواقع الصناعية.',
    status: 'needsAction',
    due: new Date(Date.now() + 259200000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface OperationalTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  isRtl?: boolean;
  initialTaskTitle?: string;
  initialTaskNotes?: string;
}

export const OperationalTasksModal: React.FC<OperationalTasksModalProps> = ({
  isOpen,
  onClose,
  isRtl = true,
  initialTaskTitle,
  initialTaskNotes,
}) => {
  const [tasks, setTasks] = useState<LocalTaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_LOCAL_TASKS;
  });

  const [newTitle, setNewTitle] = useState(initialTaskTitle || '');
  const [newNotes, setNewNotes] = useState(initialTaskNotes || '');
  const [newDue, setNewDue] = useState('');

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'complete' | 'uncomplete' | 'delete';
    task: LocalTaskItem | null;
  }>({
    isOpen: false,
    type: 'complete',
    task: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    if (initialTaskTitle) setNewTitle(initialTaskTitle);
    if (initialTaskNotes) setNewNotes(initialTaskNotes);
  }, [initialTaskTitle, initialTaskNotes]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: LocalTaskItem = {
      id: `op-task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: newTitle.trim(),
      notes: newNotes.trim() || undefined,
      due: newDue ? new Date(newDue).toISOString() : undefined,
      status: 'needsAction',
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [created, ...prev]);
    setNewTitle('');
    setNewNotes('');
    setNewDue('');
  };

  const requestCompleteToggle = (task: LocalTaskItem) => {
    setConfirmModal({
      isOpen: true,
      type: task.status === 'completed' ? 'uncomplete' : 'complete',
      task,
    });
  };

  const requestDelete = (task: LocalTaskItem) => {
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      task,
    });
  };

  const handleExecuteConfirmedMutation = () => {
    if (!confirmModal.task) return;
    const task = confirmModal.task;
    const actionType = confirmModal.type;
    setConfirmModal({ isOpen: false, type: 'complete', task: null });

    if (actionType === 'delete') {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } else {
      const nextStatus = actionType === 'complete' ? 'completed' : 'needsAction';
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, status: nextStatus, updatedAt: new Date().toISOString() } : t
        )
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-md animate-in fade-in duration-200 overflow-hidden">
      <div
        className="w-full max-w-2xl bg-white h-dvh sm:h-auto sm:max-h-[90dvh] rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border sm:border-[#D000A8]/25 overflow-hidden flex flex-col"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#D000A8]/15 flex items-center justify-between bg-[#FFFFFF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-base sm:text-lg text-[#68005F]">
                  {isRtl ? 'إدارة مهام تشغيل وتوريد الإعاشة' : 'Catering Operations & Dispatch Tasks'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#D000A8]/20 text-[#68005F] flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  <span>{isRtl ? 'حفظ محلي فوري' : 'Local Active'}</span>
                </span>
              </div>
              <p className="text-xs text-[#111111]">
                {isRtl
                  ? 'متابعة طلبات التوريد، طهي بيت العيلة، ومهام الإعاشة اليومية داخل باسط'
                  : 'Track catering orders, central kitchen batches & daily logistics tasks'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white border border-[#D000A8]/20 text-[#68005F] hover:bg-[#FAF9FB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-white">
          {/* Add New Task Form */}
          <form
            onSubmit={handleAddTask}
            className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 space-y-3"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h5 className="font-bold text-xs text-[#68005F] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-[#68005F]" />
                <span>{isRtl ? 'إضافة مهمة تشغيلية جديدة' : 'Add Operational Task'}</span>
              </h5>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setNewTitle('توريد وجبات مطبخ بيت العيلة (15 صنف مسعر)');
                    setNewNotes('التسليم في تمام الساعة 1:30 ظهراً — تعبئة حرارية معقمة مع فواتير ضريبية معتمدة.');
                  }}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] hover:border-[#68005F] transition-colors cursor-pointer"
                >
                  {isRtl ? '+ توريد بيت العيلة' : '+ Bait Al-Eila'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewTitle('مطابقة فواتير الإعاشة الشهرية للشركات');
                    setNewNotes('مراجعة نسب الهدر و10 مؤشرات حقيقية لحسابات التكلفة والوفورات.');
                  }}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] hover:border-[#68005F] transition-colors cursor-pointer"
                >
                  {isRtl ? '+ مطابقة الفواتير' : '+ Audit Invoice'}
                </button>
              </div>
            </div>

            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={isRtl ? 'عنوان المهمة (مثال: تجهيز 200 وجبة لمصنع الأغذية)' : 'Task title...'}
              className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#D000A8]/20 text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/30"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder={isRtl ? 'ملاحظات وتفاصيل التوريد، جهة الاتصال، العنوان...' : 'Notes, dispatch details, contact...'}
                  className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#D000A8]/20 text-[#111111]"
                />
              </div>
              <div>
                <input
                  type="date"
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#D000A8]/20 text-[#111111]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="px-5 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                <span>{isRtl ? 'حفظ في مهام التشغيل' : 'Add Task'}</span>
              </button>
            </div>
          </form>

          {/* Tasks List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#68005F] font-bold px-1">
              <span>{isRtl ? `المهام الحالية (${tasks.length})` : `Current Tasks (${tasks.length})`}</span>
              <span className="text-[10px] text-[#9B0087] flex items-center gap-1">
                <Database className="w-3 h-3" />
                <span>{isRtl ? 'محفوظة محلياً وآمنة' : 'Stored locally in browser'}</span>
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 text-[#4A4A4A] text-xs">
                {isRtl
                  ? 'لا توجد مهام تشغيلية حالياً. أضف مهمتك الأولى بالأعلى.'
                  : 'No operational tasks yet.'}
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => {
                  const isCompleted = task.status === 'completed';
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                        isCompleted
                          ? 'bg-[#FFFFFF] border-[#D000A8]/15 opacity-70'
                          : 'bg-white border-[#D000A8]/20 hover:border-[#68005F] shadow-xs'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => requestCompleteToggle(task)}
                        className="mt-0.5 text-[#4A4A4A] hover:text-[#68005F] transition-colors shrink-0 cursor-pointer"
                        title={isCompleted ? (isRtl ? 'إعادة المهمة' : 'Reopen') : isRtl ? 'اكتمال المهمة' : 'Complete'}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <h6
                          className={`text-xs font-bold ${
                            isCompleted
                              ? 'line-through text-[#4A4A4A]'
                              : 'text-[#68005F]'
                          }`}
                        >
                          {task.title}
                        </h6>
                        {task.notes && (
                          <p className="text-[11px] text-[#111111] mt-0.5 whitespace-pre-wrap">
                            {task.notes}
                          </p>
                        )}
                        {task.due && (
                          <div className="flex items-center gap-1 text-[10px] text-[#9B0087] mt-1 font-semibold">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(task.due).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}</span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => requestDelete(task)}
                        className="text-[#4A4A4A] hover:text-rose-700 transition-colors p-1 rounded-lg hover:bg-rose-50 shrink-0 cursor-pointer"
                        title={isRtl ? 'حذف المهمة' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#D000A8]/15 bg-[#FFFFFF] flex items-center justify-between text-xs">
          <span className="text-[#4A4A4A] text-[11px]">
            {isRtl ? 'إدارة المهام التشغيلية المحلية — باسط' : 'BASIT Local Operational Task Manager'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-[#111111] font-bold transition-colors cursor-pointer"
          >
            {isRtl ? 'إغلاق' : 'Close'}
          </button>
        </div>

        {/* Confirmation Dialog */}
        {confirmModal.isOpen && confirmModal.task && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl border border-[#D000A8]/25 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl basit-icon-frame-3d bg-white flex items-center justify-center ${
                    confirmModal.type === 'delete'
                      ? 'text-rose-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {confirmModal.type === 'delete' ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h4 className="font-black text-sm text-[#68005F]">
                    {confirmModal.type === 'delete'
                      ? isRtl
                        ? 'تأكيد حذف المهمة التشغيلية'
                        : 'Confirm Task Deletion'
                      : confirmModal.type === 'complete'
                      ? isRtl
                        ? 'تأكيد اكتمال المهمة'
                        : 'Mark Task as Completed'
                      : isRtl
                      ? 'إعادة فتح المهمة'
                      : 'Reopen Task'}
                  </h4>
                  <p className="text-xs text-[#111111]">
                    {isRtl
                      ? 'سيتم تحديث حالة المهمة فوراً في قائمة التشغيل المحلية.'
                      : 'This will immediately update the task in local storage.'}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#FFFFFF] text-xs font-semibold text-[#111111] border border-[#D000A8]/18">
                "{confirmModal.task.title}"
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal({ isOpen: false, type: 'complete', task: null })}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-[#D000A8]/25 text-[#111111] hover:border-[#68005F] transition-colors cursor-pointer"
                >
                  {isRtl ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleExecuteConfirmedMutation}
                  className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer ${
                    confirmModal.type === 'delete'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {confirmModal.type === 'delete'
                    ? isRtl
                      ? 'نعم، احذف المهمة'
                      : 'Yes, Delete'
                    : isRtl
                    ? 'نعم، قم بالتأكيد'
                    : 'Yes, Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

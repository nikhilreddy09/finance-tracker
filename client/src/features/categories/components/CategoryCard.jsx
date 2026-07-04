import { Pencil, Trash2, Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export const CategoryCard = ({ category, onEdit, onDelete }) => (
  <Card className="p-4 group flex items-center gap-3 relative">
    {/* Icon circle */}
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
      style={{ backgroundColor: category.color || '#94a3b8' }}
    >
      {category.name.charAt(0).toUpperCase()}
    </div>

    <div className="flex-1 min-w-0">
      <p className="font-medium text-surface-900 dark:text-surface-50 truncate">{category.name}</p>
      {category.parent && (
        <p className="text-xs text-surface-400 truncate">↳ {category.parent.name}</p>
      )}
      {category.isDefault && (
        <span className="inline-flex items-center gap-1 text-xs text-surface-400 mt-0.5">
          <Lock className="w-3 h-3" /> Default
        </span>
      )}
    </div>

    {/* Actions */}
    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
      <button
        onClick={onEdit}
        className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
      {!category.isDefault && (
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  </Card>
);

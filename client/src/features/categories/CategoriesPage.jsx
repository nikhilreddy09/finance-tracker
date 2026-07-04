import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoriesApi } from '@/api/categories';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { CategoryCard } from './components/CategoryCard';
import { CategoryForm } from './components/CategoryForm';

const CAT_QUERY_KEY = ['categories'];

const CategoriesPage = () => {
  const qc = useQueryClient();
  const [activeType, setActiveType] = useState('expense');
  const [formModal, setFormModal] = useState({ open: false, category: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: CAT_QUERY_KEY,
    queryFn: () => categoriesApi.list(),
  });

  const filtered = categories.filter((c) => c.type === activeType);

  const createMutation = useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: CAT_QUERY_KEY }); toast.success('Category created'); setFormModal({ open: false, category: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => categoriesApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: CAT_QUERY_KEY }); toast.success('Category updated'); setFormModal({ open: false, category: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: categoriesApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: CAT_QUERY_KEY }); toast.success('Category archived'); setDeleteConfirm(null); },
    onError: (err) => toast.error(err.response?.data?.error?.message ?? 'Cannot delete this category'),
  });

  const handleSubmit = (data) => {
    if (formModal.category) {
      updateMutation.mutate({ id: formModal.category._id, data });
    } else {
      createMutation.mutate({ ...data, type: activeType });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          {!isLoading && (
            <p className="text-sm text-surface-500 mt-0.5">{filtered.length} {activeType} categories</p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, category: null })} icon={<Plus className="w-4 h-4" />}>
          Add Category
        </Button>
      </div>

      {/* Type tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6">
        {['expense', 'income'].map((t) => (
          <button
            key={t}
            onClick={() => setActiveType(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeType === t
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Plus}
          title={`No ${activeType} categories`}
          description="Create a category to organise your transactions."
          action={<Button onClick={() => setFormModal({ open: true, category: null })} icon={<Plus className="w-4 h-4" />}>Add Category</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((cat) => (
            <CategoryCard
              key={cat._id}
              category={cat}
              onEdit={() => setFormModal({ open: true, category: cat })}
              onDelete={() => setDeleteConfirm(cat)}
            />
          ))}
        </div>
      )}

      {/* Create / Edit */}
      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, category: null })}
        title={formModal.category ? 'Edit Category' : 'Add Category'}
        size="sm"
      >
        <CategoryForm
          category={formModal.category}
          defaultType={activeType}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, category: null })}
          loading={isSaving}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Archive Category" size="sm">
        <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
          Archive <span className="font-medium text-surface-900 dark:text-surface-50">{deleteConfirm?.name}</span>? It will no longer appear in category lists but existing transactions keep their reference.
        </p>
        {deleteConfirm?.isDefault && (
          <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2 mb-4">
            Default categories cannot be archived.
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            disabled={deleteConfirm?.isDefault}
            onClick={() => deleteMutation.mutate(deleteConfirm._id)}
          >
            Archive
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default CategoriesPage;

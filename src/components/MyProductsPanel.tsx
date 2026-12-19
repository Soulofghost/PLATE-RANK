import React, { useCallback, useEffect, useState } from 'react';
import { Archive, ArchiveRestore, Plus, Star, Trash2 } from 'lucide-react';
import { USER_PRODUCT_CATEGORIES } from '../lib/personalization.ts';
import {
  addMyProduct,
  deleteMyProduct,
  fetchMyProducts,
  updateMyProduct,
} from '../services/api.ts';
import { useToast } from '../contexts/ToastContext.tsx';
import type { UserProductCategory, UserProductRecord } from '../types/index.ts';
import { BottomSheet, Button, Card, Input, Select, Skeleton } from './ui/Primitives.tsx';
import { ProductPhoto } from './ProductPhoto.tsx';

export function MyProductsPanel({ onBuildWithProduct }: { onBuildWithProduct?: (p: UserProductRecord) => void }) {
  const { showToast } = useToast();
  const [products, setProducts] = useState<UserProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [showArchived, setShowArchived] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [customName, setCustomName] = useState('');
  const [brand, setBrand] = useState('');
  const [flavour, setFlavour] = useState('');
  const [newCat, setNewCat] = useState<UserProductCategory>('Protein');
  const [servingQty, setServingQty] = useState('30');
  const [servingUnit, setServingUnit] = useState('g');
  const [kcal100, setKcal100] = useState('380');
  const [p100, setP100] = useState('75');
  const [c100, setC100] = useState('8');
  const [f100, setF100] = useState('5');
  const [qtyRemaining, setQtyRemaining] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMyProducts({
        category,
        includeArchived: showArchived,
      });
      setProducts(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load My Products.', 'error');
    } finally {
      setLoading(false);
    }
  }, [category, showArchived, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    setSaving(true);
    try {
      await addMyProduct({
        customName: customName.trim(),
        brand: brand.trim() || null,
        flavour: flavour.trim() || null,
        category: newCat,
        preferredServingQty: Math.max(1, Number(servingQty) || 100),
        preferredServingUnit: servingUnit,
        nutritionPer100gJson: {
          kcal: Number(kcal100) || 0,
          protein_g: Number(p100) || 0,
          carbs_g: Number(c100) || 0,
          fat_g: Number(f100) || 0,
        },
        quantityRemaining: qtyRemaining.trim() || null,
        expiryDate: expiryDate.trim() || null,
        personalNotes: notes.trim() || null,
      });
      showToast('Product saved to My Products.', 'success');
      setAddOpen(false);
      setCustomName('');
      setBrand('');
      setFlavour('');
      setQtyRemaining('');
      setExpiryDate('');
      setNotes('');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleFav = async (p: UserProductRecord) => {
    try {
      await updateMyProduct(p.id, { isFavorite: !p.isFavorite });
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update product.', 'error');
    }
  };

  const toggleArchive = async (p: UserProductRecord) => {
    try {
      await updateMyProduct(p.id, { isActive: !p.isActive });
      showToast(p.isActive ? 'Archived product.' : 'Restored product.', 'info');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update product.', 'error');
    }
  };

  const confirmDelete = async (id: number) => {
    try {
      await deleteMyProduct(id);
      setConfirmDeleteId(null);
      showToast('Product permanently removed.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete product.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36">
            <Select aria-label="Filter category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {USER_PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="accent-accent-lime"
            />
            Show archived
          </label>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add product
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-28 w-full" />
      ) : products.length === 0 ? (
        <Card className="p-6 text-center space-y-2">
          <p className="text-sm font-medium text-ink-primary">Your product pantry is empty</p>
          <p className="text-xs text-ink-secondary max-w-sm mx-auto">
            Save the exact whey, oats, milk, or peanut butter brands you regularly use so Build My Meal calculates nutrition instantly.
          </p>
          <div className="pt-2">
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add first product
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {products.map((p) => {
            const n = p.nutritionPer100gJson ?? {};
            const srvScale = (p.preferredServingQty || 100) / 100;
            return (
              <Card key={p.id} className={`p-3.5 flex flex-wrap items-center justify-between gap-3 ${!p.isActive ? 'opacity-65' : ''}`}>
                <div className="h-14 w-14 rounded-control border border-border-subtle bg-bg overflow-hidden shrink-0">
                  <ProductPhoto
                    src={p.imageUrl}
                    alt={p.customName}
                    category={p.category}
                    brand={p.brand}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink-primary truncate">
                    {p.brand ? `${p.brand} · ` : ''}{p.customName}{p.flavour ? ` (${p.flavour})` : ''}
                  </p>
                  <p className="text-[11px] text-ink-secondary font-mono tabular-nums mt-0.5">
                    {p.category} · {p.preferredServingQty}{p.preferredServingUnit} serving ·{' '}
                    {n.kcal != null ? `${Math.round(Number(n.kcal) * srvScale)} kcal` : 'kcal N/A'} ·{' '}
                    {n.protein_g != null ? `${Math.round(Number(n.protein_g) * srvScale * 10) / 10}g P` : 'P N/A'}
                  </p>
                  {(p.quantityRemaining || p.expiryDate || p.personalNotes) && (
                    <p className="text-[11px] text-ink-muted mt-0.5 truncate">
                      {[p.quantityRemaining ? `Left: ${p.quantityRemaining}` : null, p.expiryDate ? `Exp: ${p.expiryDate}` : null, p.personalNotes]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onBuildWithProduct && p.isActive && (
                    <Button size="sm" variant="secondary" onClick={() => onBuildWithProduct(p)}>
                      Use in meal
                    </Button>
                  )}
                  <button type="button" onClick={() => void toggleFav(p)} className="p-1.5 text-ink-muted hover:text-accent-amber" aria-label="Toggle favorite">
                    <Star className={`h-4 w-4 ${p.isFavorite ? 'fill-accent-amber text-accent-amber' : ''}`} />
                  </button>
                  <button type="button" onClick={() => void toggleArchive(p)} className="p-1.5 text-ink-muted hover:text-ink-primary" aria-label={p.isActive ? 'Archive' : 'Restore'}>
                    {p.isActive ? <Archive className="h-4 w-4" /> : <ArchiveRestore className="h-4 w-4" />}
                  </button>
                  {confirmDeleteId === p.id ? (
                    <Button size="sm" variant="danger" onClick={() => void confirmDelete(p.id)}>
                      Confirm
                    </Button>
                  ) : (
                    <button type="button" onClick={() => setConfirmDeleteId(p.id)} className="p-1.5 text-ink-muted hover:text-accent-coral" aria-label="Remove product">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add to My Products"
        footer={
          <Button type="submit" form="my-product-form" loading={saving} className="w-full" disabled={!customName.trim()}>
            Save product
          </Button>
        }
      >
        <form id="my-product-form" onSubmit={(e) => void handleAdd(e)} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Product name *" required placeholder="e.g. Rolled Oats" value={customName} onChange={(e) => setCustomName(e.target.value)} />
            <Input label="Brand" placeholder="e.g. Quaker / Pintola / Amul" value={brand} onChange={(e) => setBrand(e.target.value)} />
            <Input label="Flavour (optional)" value={flavour} onChange={(e) => setFlavour(e.target.value)} />
            <Select label="Category" value={newCat} onChange={(e) => setNewCat(e.target.value as UserProductCategory)}>
              {USER_PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Default serving qty" type="number" step="1" min="1" value={servingQty} onChange={(e) => setServingQty(e.target.value)} />
            <Select label="Unit" value={servingUnit} onChange={(e) => setServingUnit(e.target.value)}>
              {['g', 'ml', 'scoop', 'piece', 'tbsp'].map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </div>
          <p className="text-xs font-medium text-ink-secondary pt-1">Nutrition per 100g / 100ml</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <Input label="kcal" type="number" step="0.1" min="0" value={kcal100} onChange={(e) => setKcal100(e.target.value)} />
            <Input label="Protein (g)" type="number" step="0.1" min="0" value={p100} onChange={(e) => setP100(e.target.value)} />
            <Input label="Carbs (g)" type="number" step="0.1" min="0" value={c100} onChange={(e) => setC100(e.target.value)} />
            <Input label="Fat (g)" type="number" step="0.1" min="0" value={f100} onChange={(e) => setF100(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Input label="Remaining qty (optional)" placeholder="e.g. 600g left" value={qtyRemaining} onChange={(e) => setQtyRemaining(e.target.value)} />
            <Input label="Expiry date (optional)" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
          <Input label="Personal notes (optional)" placeholder="e.g. Mixes best with cold milk" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </form>
      </BottomSheet>
    </div>
  );
}

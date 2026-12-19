import { computeProductNutritionViews, evaluateProductForGoal, VERIFICATION_LABELS } from '../lib/productAnalysis.ts';
import type { GoalType, PackagedProduct } from '../types/index.ts';
import { BottomSheet, Button } from './ui/Primitives.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  products: PackagedProduct[];
  goalType: GoalType;
  userAllergies: string[];
  onRemove: (id: number) => void;
}

const fmt = (v: number | null | undefined, unit = '') =>
  typeof v === 'number' && Number.isFinite(v) ? `${Math.round(v * 10) / 10}${unit}` : 'N/A';

export function ProductCompareSheet({
  open,
  onClose,
  products,
  goalType,
  userAllergies,
  onRemove,
}: Props) {
  if (products.length === 0) return null;

  const computed = products.map((p) => ({
    product: p,
    views: computeProductNutritionViews(p),
    analysis: evaluateProductForGoal(p, goalType, userAllergies),
  }));

  const rows: Array<{ label: string; render: (item: (typeof computed)[number]) => string }> = [
    { label: 'Brand', render: (c) => c.product.brand ?? 'N/A' },
    { label: 'Flavour', render: (c) => c.product.flavour ?? 'N/A' },
    {
      label: 'Net quantity',
      render: (c) => (c.product.netQuantity ? `${c.product.netQuantity} ${c.product.quantityUnit ?? ''}` : 'N/A'),
    },
    {
      label: 'Serving size',
      render: (c) => (c.product.servingSize ? `${c.product.servingSize} ${c.product.servingSizeUnit ?? 'g'}` : 'N/A'),
    },
    { label: 'Servings / pack', render: (c) => fmt(c.views.effectiveServings) },
    { label: 'Calories / serving', render: (c) => fmt(c.views.perServing.kcal, ' kcal') },
    { label: 'Calories / 100g', render: (c) => fmt(c.views.per100.kcal, ' kcal') },
    { label: 'Protein / serving', render: (c) => fmt(c.views.perServing.protein_g, 'g') },
    { label: 'Protein / 100g', render: (c) => fmt(c.views.per100.protein_g, 'g') },
    { label: 'Protein / 100 kcal', render: (c) => fmt(c.analysis.proteinPer100Kcal, 'g') },
    { label: 'Carbs / 100g', render: (c) => fmt(c.views.per100.carbs_g, 'g') },
    { label: 'Sugar / 100g', render: (c) => fmt(c.views.per100.sugars_g, 'g') },
    { label: 'Added sugar / 100g', render: (c) => fmt(c.views.per100.added_sugars_g, 'g') },
    { label: 'Fiber / 100g', render: (c) => fmt(c.views.per100.fiber_g, 'g') },
    { label: 'Fat / 100g', render: (c) => fmt(c.views.per100.fat_g, 'g') },
    { label: 'Sat fat / 100g', render: (c) => fmt(c.views.per100.sat_fat_g, 'g') },
    { label: 'Sodium / 100g', render: (c) => fmt(c.views.per100.sodium_mg, ' mg') },
    { label: 'MRP', render: (c) => (c.product.mrp ? `₹${c.product.mrp}` : 'N/A') },
    {
      label: 'Allergens',
      render: (c) => (c.product.allergensJson?.length ? c.product.allergensJson.join(', ') : 'Not declared'),
    },
    {
      label: 'Additives count',
      render: (c) => String(c.product.additivesJson?.length ?? 0),
    },
    {
      label: 'Source status',
      render: (c) => VERIFICATION_LABELS[c.product.verificationStatus] ?? c.product.verificationStatus,
    },
    { label: `Fit (${goalType.replace('_', ' ')})`, render: (c) => c.analysis.goalFitLabel },
  ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={`Compare products (${products.length})`}
      footer={
        <p className="text-[11px] text-ink-muted">
          N/A indicates the value was not provided by the verified label or database source. Goal fit considers protein efficiency, sugar, fat, and your active goal — not protein alone.
        </p>
      }
    >
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-xs border-collapse min-w-[460px]">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2.5 pr-3 text-ink-muted font-medium w-36">Metric</th>
              {computed.map(({ product }) => (
                <th key={product.id} className="text-left py-2.5 px-2 align-top min-w-[130px]">
                  <p className="text-ink-primary font-semibold line-clamp-2">{product.productName}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-1 px-0 min-h-[26px] text-[11px] text-accent-coral"
                    onClick={() => onRemove(product.id)}
                  >
                    Remove
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle/70">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="py-2 pr-3 text-ink-secondary whitespace-nowrap">{row.label}</td>
                {computed.map((item) => (
                  <td key={item.product.id} className="py-2 px-2 font-mono tabular-nums text-ink-primary">
                    {row.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BottomSheet>
  );
}

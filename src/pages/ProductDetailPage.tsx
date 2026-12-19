import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  Info,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  Button,
  Card,
  ErrorState,
  Input,
  SegmentedControl,
  Select,
  Skeleton,
} from '../components/ui/Primitives.tsx';
import { ProductPhoto } from '../components/ProductPhoto.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import {
  checkUserAllergens,
  computeProductNutritionViews,
  evaluateProductForGoal,
  extractAdditives,
  parseIngredientsList,
  productToEditableMealItem,
  VERIFICATION_LABELS,
} from '../lib/productAnalysis.ts';
import { computeProteinValueMetrics } from '../lib/intelligence.ts';
import {
  addMyProduct,
  enrichProductDetails,
  fetchProductDetail,
  researchProductOnline,
  saveMealLog,
  toggleFavoriteProduct,
} from '../services/api.ts';
import type { MealType, PackagedProduct, ProductNutritionMap } from '../types/index.ts';

type NutritionMode = 'per100' | 'perServing' | 'perPackage' | 'custom';

const MEAL_SLOTS: Array<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'pre_workout', label: 'Pre-workout' },
  { value: 'post_workout', label: 'Post-workout' },
];

const ALL_NUTRITION_FIELDS: Array<{ key: string; label: string; unit: string }> = [
  { key: 'kcal', label: 'Energy', unit: ' kcal' },
  { key: 'kj', label: 'Energy (kJ)', unit: ' kJ' },
  { key: 'protein_g', label: 'Protein', unit: ' g' },
  { key: 'carbs_g', label: 'Carbohydrates', unit: ' g' },
  { key: 'sugars_g', label: 'Total sugars', unit: ' g' },
  { key: 'added_sugars_g', label: 'Added sugars', unit: ' g' },
  { key: 'fiber_g', label: 'Dietary fiber', unit: ' g' },
  { key: 'fat_g', label: 'Total fat', unit: ' g' },
  { key: 'sat_fat_g', label: 'Saturated fat', unit: ' g' },
  { key: 'trans_fat_g', label: 'Trans fat', unit: ' g' },
  { key: 'mono_fat_g', label: 'Monounsaturated fat', unit: ' g' },
  { key: 'poly_fat_g', label: 'Polyunsaturated fat', unit: ' g' },
  { key: 'cholesterol_mg', label: 'Cholesterol', unit: ' mg' },
  { key: 'sodium_mg', label: 'Sodium', unit: ' mg' },
  { key: 'salt_g', label: 'Salt', unit: ' g' },
  { key: 'calcium_mg', label: 'Calcium', unit: ' mg' },
  { key: 'iron_mg', label: 'Iron', unit: ' mg' },
  { key: 'potassium_mg', label: 'Potassium', unit: ' mg' },
  { key: 'magnesium_mg', label: 'Magnesium', unit: ' mg' },
  { key: 'zinc_mg', label: 'Zinc', unit: ' mg' },
  { key: 'phosphorus_mg', label: 'Phosphorus', unit: ' mg' },
  { key: 'vitamin_a_ug', label: 'Vitamin A', unit: ' µg' },
  { key: 'vitamin_c_mg', label: 'Vitamin C', unit: ' mg' },
  { key: 'vitamin_d_ug', label: 'Vitamin D', unit: ' µg' },
  { key: 'vitamin_e_mg', label: 'Vitamin E', unit: ' mg' },
  { key: 'vitamin_b1_mg', label: 'Vitamin B1 (Thiamin)', unit: ' mg' },
  { key: 'vitamin_b2_mg', label: 'Vitamin B2 (Riboflavin)', unit: ' mg' },
  { key: 'vitamin_b3_mg', label: 'Vitamin B3 (Niacin)', unit: ' mg' },
  { key: 'vitamin_b6_mg', label: 'Vitamin B6', unit: ' mg' },
  { key: 'vitamin_b12_ug', label: 'Vitamin B12', unit: ' µg' },
  { key: 'folate_ug', label: 'Folate', unit: ' µg' },
];

const MISSING_COPY = 'Not available on the verified label/data source';

function fmtVal(val: number | null | undefined, unit: string): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return MISSING_COPY;
  return `${Math.round(val * 100) / 100}${unit}`;
}

function fmtShort(val: number | null | undefined, unit: string): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 'N/A';
  return `${Math.round(val * 10) / 10}${unit}`;
}

function Collapsible({
  title,
  subtitle,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-primary">{title}</p>
          {subtitle && <p className="text-[11px] text-ink-muted mt-0.5 truncate">{subtitle}</p>}
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-ink-muted shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-ink-muted shrink-0" />
        )}
      </button>
      {open && <div className="border-t border-border-subtle px-4 py-3.5">{children}</div>}
    </Card>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<PackagedProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<NutritionMode>('perServing');
  const [customQty, setCustomQty] = useState('30');
  const [mealSlot, setMealSlot] = useState<MealType>('snack');
  const [logging, setLogging] = useState(false);

  const [researchLoading, setResearchLoading] = useState(false);
  const [researchSummary, setResearchSummary] = useState<string | null>(null);
  const [researchCitations, setResearchCitations] = useState<Array<{ url: string; title: string }>>([]);
  const [researchAt, setResearchAt] = useState<string | null>(null);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [enrichLoading, setEnrichLoading] = useState(false);
  const [enrichFeedback, setEnrichFeedback] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [priceInput, setPriceInput] = useState('');

  const loadProduct = useCallback(async () => {
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      setError('Invalid product ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProductDetail(productId);
      setProduct(data);
      setActiveImageIdx(0);
      setEnrichFeedback(null);
      const savedSummary =
        typeof data.sourceMetadataJson?.['lastWebResearchSummary'] === 'string'
          ? (data.sourceMetadataJson['lastWebResearchSummary'] as string)
          : null;
      const savedAt =
        typeof data.sourceMetadataJson?.['lastWebResearchAt'] === 'string'
          ? (data.sourceMetadataJson['lastWebResearchAt'] as string)
          : null;
      if (savedSummary) setResearchSummary(savedSummary);
      if (savedAt) setResearchAt(savedAt);
      if (data.servingSize && data.servingSize > 0) {
        setCustomQty(String(data.servingSize));
      } else {
        setCustomQty('100');
      }
      setPriceInput(data.mrp && Number(data.mrp) > 0 ? String(data.mrp) : '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load product details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const parsedCustomQty = Number(customQty);
  const safeCustomQty = Number.isFinite(parsedCustomQty) && parsedCustomQty > 0 ? parsedCustomQty : 100;

  // All derived hooks run strictly before any conditional returns
  const views = useMemo(
    () => (product ? computeProductNutritionViews(product, safeCustomQty) : null),
    [product, safeCustomQty],
  );

  const goalAnalysis = useMemo(
    () =>
      product
        ? evaluateProductForGoal(product, profile?.goalType ?? 'recomp', profile?.allergiesJson ?? [])
        : null,
    [product, profile?.goalType, profile?.allergiesJson],
  );

  const allergenMatches = useMemo(
    () => (product ? checkUserAllergens(product, profile?.allergiesJson ?? []) : []),
    [product, profile?.allergiesJson],
  );

  const ingredients = useMemo(() => {
    if (!product) return [];
    if (product.ingredientsJson?.length) return product.ingredientsJson;
    return parseIngredientsList(product.ingredientsText);
  }, [product]);

  const additives = useMemo(() => {
    if (!product) return [];
    if (product.additivesJson?.length) return product.additivesJson;
    return extractAdditives(product.ingredientsText, product.labelsJson ?? []);
  }, [product]);

  const activeMap: ProductNutritionMap = useMemo(() => {
    if (!views) return {};
    if (mode === 'per100') return views.per100;
    if (mode === 'perServing') return views.perServing;
    if (mode === 'perPackage') return views.perPackage;
    return views.forCustom;
  }, [views, mode]);

  const valueMetrics = useMemo(() => {
    const parsedMrp = Number(priceInput);
    const effectiveMrp = Number.isFinite(parsedMrp) && parsedMrp > 0 ? parsedMrp : product?.mrp ?? null;
    const prot100 =
      typeof product?.nutritionPer100gJson?.protein_g === 'number'
        ? product.nutritionPer100gJson.protein_g
        : null;
    return computeProteinValueMetrics({
      mrpInr: effectiveMrp,
      netQuantity: product?.netQuantity ?? null,
      quantityUnit: product?.quantityUnit ?? 'g',
      proteinPer100g: prot100,
      servingSizeG: product?.servingSize ?? null,
    });
  }, [priceInput, product]);

  const handleAddToMyProducts = async () => {
    if (!product) return;
    try {
      const catMap: Record<string, string> = {
        'Protein powder': 'Protein',
        'Whey isolate': 'Protein',
        'Whey concentrate': 'Protein',
        'Mass gainer': 'Protein',
        'Protein bar': 'Protein',
        'Dairy & yogurt': 'Dairy',
        'Oats & cereal': 'Grains',
        'Peanut butter': 'Nut butters',
        'Creatine & supplement': 'Supplements',
        'Electrolyte & hydration': 'Supplements',
        'Beverage & juice': 'Drinks',
        'Biscuits & snacks': 'Snacks',
      };
      await addMyProduct({
        productId: product.id,
        customName: product.productName,
        brand: product.brand,
        flavour: product.flavour,
        barcode: product.barcode,
        imageUrl: product.productImagesJson?.[0] ?? null,
        source: product.verificationStatus,
        preferredServingQty: product.servingSize && product.servingSize > 0 ? product.servingSize : 100,
        preferredServingUnit: product.servingSizeUnit ?? product.quantityUnit ?? 'g',
        nutritionPer100gJson: product.nutritionPer100gJson ?? {},
        category: (product.category && catMap[product.category]) || 'Other',
      });
      showToast('Added to My Products inventory.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add to My Products.', 'error');
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
    try {
      const nextFav = await toggleFavoriteProduct(product.id);
      setProduct({ ...product, isFavorite: nextFav });
      showToast(nextFav ? 'Saved to favorites.' : 'Removed from favorites.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update favorite.', 'error');
    }
  };

  const handleLogPortion = async (gramsOrMl: number, label: string) => {
    if (!product || !Number.isFinite(gramsOrMl) || gramsOrMl <= 0) return;
    setLogging(true);
    try {
      const item = productToEditableMealItem(product, gramsOrMl, label);
      const today = new Date().toISOString().slice(0, 10);
      await saveMealLog({
        mealTitle: product.productName,
        mealType: mealSlot,
        mealDate: today,
        items: [item],
        isRestaurantCooked: false,
        oilGheeTbsp: 0,
        notes: `Logged from Products (${label})`,
      });
      showToast(`Logged ${product.productName} (${label}) to ${mealSlot.replace('_', ' ')}.`, 'success');
      navigate('/');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not log product.', 'error');
    } finally {
      setLogging(false);
    }
  };

  const handleResearch = async () => {
    if (!product) return;
    setResearchLoading(true);
    setResearchError(null);
    try {
      const res = await researchProductOnline(product.id);
      setResearchSummary(res.summary);
      setResearchCitations(res.sources ?? []);
      setResearchAt(res.retrievedAt);
      setProduct((prev) => {
        if (!prev) return prev;
        if (!res.savedSources?.length) return prev;
        const existing = prev.sources ?? [];
        const seen = new Set(existing.map((s) => s.id));
        const merged = [...res.savedSources.filter((s) => !seen.has(s.id)), ...existing];
        return { ...prev, sources: merged };
      });
      showToast('Web research updated with citations.', 'success');
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Web research failed.');
    } finally {
      setResearchLoading(false);
    }
  };

  const handleEnrich = async () => {
    if (!product) return;
    setEnrichLoading(true);
    setResearchError(null);
    setEnrichFeedback(null);
    try {
      const res = await enrichProductDetails(product.id);
      setProduct(res.product);
      if (res.summary) setResearchSummary(res.summary);
      if (res.sources?.length) setResearchCitations(res.sources);
      setResearchAt(res.retrievedAt);
      if (res.product.mrp && Number(res.product.mrp) > 0 && !priceInput) {
        setPriceInput(String(res.product.mrp));
      }
      const parts: string[] = [];
      if (res.imagesAdded > 0) parts.push(`${res.imagesAdded} real photo${res.imagesAdded === 1 ? '' : 's'} added`);
      if (res.fieldsUpdated.length > 0) parts.push(`${res.fieldsUpdated.length} field${res.fieldsUpdated.length === 1 ? '' : 's'} updated`);
      const msg =
        parts.length > 0
          ? `Fetched from ${res.sourcesChecked.join(', ') || 'online sources'}: ${parts.join(' · ')}.`
          : `Checked ${res.sourcesChecked.join(', ') || 'online sources'} — no missing fields or new photos found.`;
      setEnrichFeedback(msg);
      showToast(parts.length > 0 ? `Updated: ${parts.join(', ')}.` : 'Already up to date.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not fetch company details and photos.';
      setResearchError(msg);
      showToast(msg, 'error');
    } finally {
      setEnrichLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !product || !views || !goalAnalysis) {
    return (
      <div className="space-y-4">
        <Link to="/products" className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <ErrorState message={error ?? 'Product not found.'} onRetry={() => void loadProduct()} />
      </div>
    );
  }

  const unitLabel = product.servingSizeUnit ?? product.quantityUnit ?? 'g';
  const baseServingQty = views.servingG ?? 100;
  const modeNote =
    mode === 'per100'
      ? `Per 100 ${unitLabel === 'ml' ? 'ml' : 'g'}`
      : mode === 'perServing'
        ? product.servingSize
          ? `Per serving (${product.servingSize} ${unitLabel}${product.servingSizeLabel ? ` · ${product.servingSizeLabel}` : ''})`
          : 'Per serving (serving size not declared)'
        : mode === 'perPackage'
          ? product.netQuantity
            ? `Entire package (${product.netQuantity} ${product.quantityUnit ?? unitLabel})`
            : 'Entire package (net quantity not declared)'
          : `Custom portion (${safeCustomQty} ${unitLabel})`;

  const fitColor =
    goalAnalysis.goalFitLabel === 'Strong fit'
      ? 'text-accent-lime'
      : goalAnalysis.goalFitLabel === 'Occasional / caution'
        ? 'text-accent-coral'
        : goalAnalysis.goalFitLabel === 'Moderate fit'
          ? 'text-accent-amber'
          : 'text-ink-secondary';

  return (
    <div className="space-y-4 max-w-3xl pb-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleAddToMyProducts()}>
            <Plus className="h-3.5 w-3.5" /> My Products
          </Button>
          <Button size="sm" variant="secondary" onClick={() => void handleToggleFavorite()}>
            <Star className={`h-3.5 w-3.5 ${product.isFavorite ? 'fill-accent-amber text-accent-amber' : ''}`} />
            {product.isFavorite ? 'Saved' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Header Card & Real Multi-Photo Gallery */}
      {(() => {
        const gallery = product.productImagesJson ?? [];
        const safeIdx = gallery.length > 0 ? Math.min(activeImageIdx, gallery.length - 1) : 0;
        const activePhotoUrl = gallery[safeIdx];
        const photoLabels =
          product.sourceMetadataJson?.['photoLabelsJson'] &&
          typeof product.sourceMetadataJson['photoLabelsJson'] === 'object'
            ? (product.sourceMetadataJson['photoLabelsJson'] as Record<string, string>)
            : {};
        const officialSiteRaw = product.sourceMetadataJson?.['officialWebsiteUrl'];
        const officialSiteUrl =
          typeof officialSiteRaw === 'string' && officialSiteRaw.startsWith('https://')
            ? officialSiteRaw
            : null;
        const lastEnrichedAt =
          typeof product.sourceMetadataJson?.['lastEnrichedAt'] === 'string'
            ? (product.sourceMetadataJson['lastEnrichedAt'] as string)
            : null;

        return (
          <>
            <Card className="p-4 sm:p-5 space-y-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => activePhotoUrl && setLightboxOpen(true)}
                  disabled={!activePhotoUrl}
                  aria-label={activePhotoUrl ? 'Inspect product photo full size' : undefined}
                  className={`group relative h-24 w-24 sm:h-28 sm:w-28 rounded-card border border-border-subtle bg-bg shrink-0 overflow-hidden ${
                    activePhotoUrl ? 'cursor-zoom-in' : 'cursor-default'
                  }`}
                >
                  <ProductPhoto
                    src={activePhotoUrl}
                    alt={product.productName}
                    category={product.category}
                    brand={product.brand}
                  />
                  {activePhotoUrl && (
                    <span className="absolute bottom-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-bg/85 text-ink-primary border border-border-subtle opacity-90 group-hover:opacity-100">
                      <ZoomIn className="h-3 w-3" />
                    </span>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  {product.brand && <p className="text-xs font-medium text-accent-lime">{product.brand}</p>}
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-ink-primary leading-snug">
                    {product.productName}
                  </h1>
                  <p className="text-xs text-ink-secondary mt-1">
                    {[
                      product.flavour,
                      product.variant,
                      product.netQuantity ? `${product.netQuantity} ${product.quantityUnit ?? ''}` : null,
                      product.mrp ? `₹${product.mrp} MRP` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Packaged product'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1 text-ink-secondary">
                      <ShieldCheck className="h-3.5 w-3.5 text-accent-lime" />
                      {VERIFICATION_LABELS[product.verificationStatus] ?? product.verificationStatus}
                    </span>
                    {product.barcode && <span className="font-mono">GTIN {product.barcode}</span>}
                    {product.vegStatus && product.vegStatus !== 'unknown' && (
                      <span className="capitalize">{product.vegStatus.replace('_', ' ')}</span>
                    )}
                  </div>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="space-y-1.5 pt-1 border-t border-border-subtle/70">
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span>Real pack &amp; label photos ({gallery.length})</span>
                    <span>{photoLabels[activePhotoUrl] ?? 'Product photo'}</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`relative h-16 w-16 rounded-control border shrink-0 overflow-hidden bg-bg transition-colors ${
                          idx === safeIdx
                            ? 'border-accent-lime ring-1 ring-accent-lime/60'
                            : 'border-border-subtle hover:border-ink-muted'
                        }`}
                        title={photoLabels[imgUrl] ?? `Photo ${idx + 1}`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.productName} ${photoLabels[imgUrl] ?? idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        {photoLabels[imgUrl] && (
                          <span className="absolute inset-x-0 bottom-0 bg-bg/85 px-1 py-0.5 text-[9px] text-ink-primary truncate text-center">
                            {photoLabels[imgUrl].replace(' label', '')}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle/70">
                <div className="text-[11px] text-ink-muted min-w-0">
                  {lastEnrichedAt ? (
                    <span>Last synced {new Date(lastEnrichedAt).toLocaleDateString()}</span>
                  ) : (
                    <span>Pull real pack photos &amp; company info from Open Food Facts, USDA &amp; brand pages.</span>
                  )}
                </div>
                <Button size="sm" loading={enrichLoading} onClick={() => void handleEnrich()}>
                  <RefreshCw className={`h-3.5 w-3.5 ${enrichLoading ? 'animate-spin' : ''}`} />
                  Fetch company details &amp; photos
                </Button>
              </div>

              {enrichFeedback && (
                <p className="rounded-control border border-accent-lime/30 bg-accent-lime/10 px-3 py-2 text-[11px] text-ink-primary">
                  {enrichFeedback}
                </p>
              )}
            </Card>

            {/* Official Company & Manufacturer Summary Card */}
            {(product.manufacturer ||
              product.brandOwner ||
              product.marketer ||
              product.importer ||
              product.customerCare ||
              product.description ||
              officialSiteUrl) && (
              <Card className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-accent-lime shrink-0" />
                    <h2 className="text-sm font-semibold text-ink-primary">Official company details</h2>
                  </div>
                  {officialSiteUrl && (
                    <a
                      href={officialSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent-lime hover:underline"
                    >
                      <span>Visit brand site</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
                {product.description && (
                  <p className="text-xs text-ink-secondary leading-relaxed">{product.description}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs pt-1">
                  {[
                    ['Brand owner', product.brandOwner],
                    ['Manufacturer', product.manufacturer],
                    ['Marketer', product.marketer],
                    ['Importer', product.importer],
                    ['Country of origin', product.countryOfOrigin],
                    ['Customer care', product.customerCare],
                  ]
                    .filter(([, val]) => Boolean(val))
                    .map(([label, val]) => (
                      <div key={String(label)} className="min-w-0">
                        <p className="text-[11px] text-ink-muted">{label}</p>
                        <p className="text-ink-primary break-words">{val}</p>
                      </div>
                    ))}
                </div>
              </Card>
            )}

            {/* Full-screen Lightbox for Label Inspection */}
            {lightboxOpen && activePhotoUrl && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                onClick={() => setLightboxOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label="Product photo viewer"
              >
                <div
                  className="relative max-w-3xl w-full flex flex-col items-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-full flex items-center justify-between text-xs text-ink-secondary">
                    <span>{photoLabels[activePhotoUrl] ?? 'Product photo'}</span>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-border-subtle bg-surface text-ink-primary hover:bg-bg"
                      aria-label="Close photo viewer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <img
                    src={activePhotoUrl}
                    alt={product.productName}
                    referrerPolicy="no-referrer"
                    className="max-h-[75vh] w-auto rounded-card border border-border-subtle bg-bg object-contain"
                  />
                  {gallery.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto max-w-full py-1">
                      {gallery.map((u, idx) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          className={`h-12 w-12 rounded-control border overflow-hidden shrink-0 ${
                            idx === safeIdx ? 'border-accent-lime' : 'border-border-subtle opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={u} alt={`View ${idx + 1}`} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        );
      })()}

      {/* Personal Allergy Banner */}
      {allergenMatches.length > 0 && (
        <div className="rounded-card border border-accent-coral/50 bg-accent-coral/10 p-3.5 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-accent-coral shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-accent-coral">Allergy warning based on your profile</p>
            <ul className="mt-1 list-disc pl-4 space-y-0.5 text-ink-primary">
              {allergenMatches.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Dynamic Nutrition Calculator */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink-primary">Nutrition calculator</h2>
          <span className="text-[11px] text-ink-muted">{modeNote}</span>
        </div>

        <SegmentedControl<NutritionMode>
          className="w-full overflow-x-auto"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'per100', label: `Per 100${unitLabel === 'ml' ? 'ml' : 'g'}` },
            { value: 'perServing', label: 'Per serving' },
            { value: 'perPackage', label: 'Per pack' },
            { value: 'custom', label: 'Custom' },
          ]}
        />

        {mode === 'custom' && (
          <div className="max-w-[200px]">
            <Input
              label={`Custom quantity (${unitLabel})`}
              type="number"
              step="1"
              min="1"
              value={customQty}
              onChange={(e) => setCustomQty(e.target.value)}
            />
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: 'Energy', value: fmtShort(activeMap.kcal, ' kcal') },
            { label: 'Protein', value: fmtShort(activeMap.protein_g, 'g') },
            { label: 'Carbs', value: fmtShort(activeMap.carbs_g, 'g') },
            { label: 'Total fat', value: fmtShort(activeMap.fat_g, 'g') },
            { label: 'Sugars', value: fmtShort(activeMap.sugars_g, 'g') },
            { label: 'Added sugar', value: fmtShort(activeMap.added_sugars_g, 'g') },
            { label: 'Fiber', value: fmtShort(activeMap.fiber_g, 'g') },
            { label: 'Sodium', value: fmtShort(activeMap.sodium_mg, ' mg') },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-control border border-border-subtle bg-bg p-3"
            >
              <p className="text-[11px] text-ink-muted">{stat.label}</p>
              <p className="text-base font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
        {Object.values(activeMap).every((v) => v === null || v === undefined) && (
          <p className="text-xs text-ink-muted">{MISSING_COPY}.</p>
        )}
      </Card>

      {/* Log to Daily Food Log */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Add to today&apos;s food log</h2>
            <p className="text-[11px] text-ink-muted mt-0.5">
              Uses verified nutrition values scaled by serving weight ({baseServingQty} {unitLabel}/serving).
            </p>
          </div>
          <div className="w-40">
            <Select
              label="Meal slot"
              value={mealSlot}
              onChange={(e) => setMealSlot(e.target.value as MealType)}
            >
              {MEAL_SLOTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            loading={logging}
            onClick={() => void handleLogPortion(baseServingQty * 0.5, `0.5× serving`)}
          >
            <Plus className="h-3.5 w-3.5" /> 0.5× srv
          </Button>
          <Button
            size="sm"
            loading={logging}
            onClick={() => void handleLogPortion(baseServingQty, `1× serving`)}
          >
            <Plus className="h-3.5 w-3.5" /> 1× srv ({baseServingQty}
            {unitLabel})
          </Button>
          <Button
            size="sm"
            variant="secondary"
            loading={logging}
            onClick={() => void handleLogPortion(baseServingQty * 2, `2× serving`)}
          >
            <Plus className="h-3.5 w-3.5" /> 2× srv
          </Button>
          <Button
            size="sm"
            variant="secondary"
            loading={logging}
            onClick={() => void handleLogPortion(safeCustomQty, `${safeCustomQty} ${unitLabel}`)}
          >
            Log custom ({safeCustomQty}
            {unitLabel})
          </Button>
        </div>
      </Card>

      {/* Goal-Fit Product Analysis (distinct from Meal Plate Score) */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Goal-fit product analysis</h2>
            <p className="text-[11px] text-ink-muted mt-0.5">
              Separate from your meal Plate Score — evaluates this item against your{' '}
              {(profile?.goalType ?? 'recomp').replace('_', ' ')} goal.
            </p>
          </div>
          <span className={`text-sm font-semibold ${fitColor}`}>{goalAnalysis.goalFitLabel}</span>
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed">{goalAnalysis.summary}</p>

        {goalAnalysis.proteinPer100Kcal !== null && (
          <p className="text-xs font-mono tabular-nums text-ink-primary">
            Protein efficiency: {goalAnalysis.proteinPer100Kcal}g / 100 kcal
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {goalAnalysis.advantages.length > 0 && (
            <div className="rounded-control border border-border-subtle bg-bg p-3 space-y-1">
              <p className="font-semibold text-accent-lime">Advantages</p>
              <ul className="list-disc pl-4 space-y-0.5 text-ink-secondary">
                {goalAnalysis.advantages.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
          {goalAnalysis.considerations.length > 0 && (
            <div className="rounded-control border border-border-subtle bg-bg p-3 space-y-1">
              <p className="font-semibold text-accent-amber">Considerations</p>
              <ul className="list-disc pl-4 space-y-0.5 text-ink-secondary">
                {goalAnalysis.considerations.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      {/* Value for Money (Protein-per-₹100 calculator) */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Value for money</h2>
            <p className="text-[11px] text-ink-muted mt-0.5">
              {product.netQuantity && product.netQuantity > 0
                ? `Based on ${product.netQuantity} ${product.quantityUnit ?? 'g'} pack weight.`
                : 'Add pack weight or price to calculate protein per ₹100.'}
            </p>
          </div>
          <span
            className={`text-xs font-semibold ${
              valueMetrics.valueLabel === 'Elite value' || valueMetrics.valueLabel === 'Good value'
                ? 'text-accent-lime'
                : valueMetrics.valueLabel === 'Premium'
                  ? 'text-accent-amber'
                  : 'text-ink-secondary'
            }`}
          >
            {valueMetrics.valueLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <Input
            label="Price paid / MRP (₹)"
            type="number"
            min="1"
            step="1"
            placeholder="e.g. 1999"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
          />
          <div className="rounded-control border border-border-subtle bg-bg px-3 py-2">
            <p className="text-[10px] text-ink-muted">Protein / ₹100</p>
            <p className="text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
              {valueMetrics.proteinPer100Inr !== null ? `${valueMetrics.proteinPer100Inr}g` : '—'}
            </p>
          </div>
          <div className="rounded-control border border-border-subtle bg-bg px-3 py-2">
            <p className="text-[10px] text-ink-muted">Cost / 25g protein</p>
            <p className="text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
              {valueMetrics.inrPer25gProtein !== null ? `₹${valueMetrics.inrPer25gProtein}` : '—'}
            </p>
          </div>
          <div className="rounded-control border border-border-subtle bg-bg px-3 py-2">
            <p className="text-[10px] text-ink-muted">Cost / serving</p>
            <p className="text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
              {valueMetrics.costPerServingInr !== null ? `₹${valueMetrics.costPerServingInr}` : '—'}
            </p>
          </div>
        </div>
      </Card>

      {/* Expandable Full Nutrition Table */}
      <Collapsible
        title="Full macro & micronutrient table"
        subtitle={modeNote}
        defaultOpen={false}
      >
        <div className="divide-y divide-border-subtle/70 text-xs">
          {ALL_NUTRITION_FIELDS.map((field) => {
            const val = activeMap[field.key];
            const missing = typeof val !== 'number' || !Number.isFinite(val);
            return (
              <div key={field.key} className="py-2 flex items-start justify-between gap-4">
                <span className="text-ink-secondary">{field.label}</span>
                <span
                  className={`text-right ${
                    missing ? 'text-ink-muted text-[11px]' : 'font-mono tabular-nums text-ink-primary'
                  }`}
                >
                  {fmtVal(val, field.unit)}
                </span>
              </div>
            );
          })}
        </div>
      </Collapsible>

      {/* Ingredients */}
      <Collapsible
        title="Ingredients breakdown"
        subtitle={ingredients.length > 0 ? `${ingredients.length} listed in label order` : 'Not declared'}
        defaultOpen={true}
      >
        {product.ingredientsText ? (
          <div className="space-y-3 text-xs">
            <p className="text-ink-secondary leading-relaxed">{product.ingredientsText}</p>
            {ingredients.length > 0 && (
              <div className="divide-y divide-border-subtle/70 border-t border-border-subtle pt-1">
                {ingredients.map((ing, i) => (
                  <div key={i} className="py-2 space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-medium text-ink-primary">
                        {i + 1}. {ing.name}
                      </span>
                      {ing.category && <span className="text-[11px] text-ink-muted">{ing.category}</span>}
                    </div>
                    {ing.purpose && <p className="text-[11px] text-ink-secondary">{ing.purpose}</p>}
                    {ing.note && <p className="text-[11px] text-accent-amber">{ing.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-ink-muted">{MISSING_COPY}.</p>
        )}
      </Collapsible>

      {/* Additives */}
      <Collapsible
        title="Additives & INS / E-numbers"
        subtitle={additives.length > 0 ? `${additives.length} detected` : 'None identified in label text'}
      >
        {additives.length > 0 ? (
          <div className="divide-y divide-border-subtle/70 text-xs">
            {additives.map((ad) => (
              <div key={ad.code} className="py-2 space-y-0.5">
                <p className="text-ink-primary font-medium">
                  <span className="font-mono text-accent-lime mr-2">{ad.code}</span>
                  {ad.name}
                </p>
                <p className="text-[11px] text-ink-secondary">
                  {ad.function} — {ad.purpose}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-muted">
            No INS/E-number additive codes were detected on the available label text.
          </p>
        )}
      </Collapsible>

      {/* Allergens & Dietary Tags */}
      <Collapsible title="Allergens & dietary labels">
        <div className="space-y-3 text-xs">
          <div>
            <p className="font-semibold text-ink-primary mb-1">Contains (declared)</p>
            <p className="text-ink-secondary">
              {product.allergensJson?.length ? product.allergensJson.join(', ') : 'Unknown / not declared on source'}
            </p>
          </div>
          <div>
            <p className="font-semibold text-ink-primary mb-1">May contain / traces</p>
            <p className="text-ink-secondary">
              {product.tracesJson?.length ? product.tracesJson.join(', ') : 'Not declared'}
            </p>
          </div>
          <div>
            <p className="font-semibold text-ink-primary mb-1">Labels & tags</p>
            <p className="text-ink-secondary">
              {product.labelsJson?.length ? product.labelsJson.join(', ') : 'None listed'}
            </p>
          </div>
        </div>
      </Collapsible>

      {/* Indian Packet & FSSAI Details */}
      <Collapsible title="Indian packet & FSSAI regulatory details">
        <div className="space-y-3 text-xs">
          <div className="rounded-control border border-border-subtle bg-bg p-2.5 flex items-start gap-2 text-[11px] text-ink-secondary">
            <Info className="h-3.5 w-3.5 text-ink-muted shrink-0 mt-0.5" />
            <span>
              Displaying a printed FSSAI license number only records what appears on the label or source — it does not verify active registration or certify legal compliance.
            </span>
          </div>
          <div className="divide-y divide-border-subtle/70">
            {[
              ['FSSAI License No.', product.fssaiLicenseNumber],
              ['Manufacturer', product.manufacturer],
              ['Brand owner', product.brandOwner],
              ['Marketer', product.marketer],
              ['Importer', product.importer],
              ['Address', product.manufacturerAddress],
              ['Country of origin', product.countryOfOrigin],
              ['MRP', product.mrp ? `₹${product.mrp}` : null],
              ['Batch / lot no.', product.batchNumber],
              ['Mfg date', product.manufacturingDate],
              ['Packing date', product.packagingDate],
              ['Best before', product.bestBeforeDate],
              ['Expiry date', product.expiryDate],
              ['Customer care', product.customerCare],
            ].map(([label, val]) => (
              <div key={String(label)} className="py-2 flex items-start justify-between gap-4">
                <span className="text-ink-secondary shrink-0">{label}</span>
                <span className={`text-right ${val ? 'text-ink-primary font-mono' : 'text-ink-muted text-[11px]'}`}>
                  {val ?? MISSING_COPY}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Collapsible>

      {/* Packaging, Storage & Preparation */}
      <Collapsible title="Packaging, storage & preparation">
        <div className="space-y-2.5 text-xs">
          <div>
            <p className="font-semibold text-ink-primary">Storage instructions</p>
            <p className="text-ink-secondary mt-0.5">{product.storageInstructions ?? MISSING_COPY}</p>
          </div>
          <div>
            <p className="font-semibold text-ink-primary">Preparation instructions</p>
            <p className="text-ink-secondary mt-0.5">{product.preparationInstructions ?? MISSING_COPY}</p>
          </div>
        </div>
      </Collapsible>

      {/* Source Conflicts */}
      {product.conflictsJson && product.conflictsJson.length > 0 && (
        <Collapsible
          title={`Source conflicts detected (${product.conflictsJson.length})`}
          subtitle="Differences recorded between sources"
          defaultOpen={true}
        >
          <div className="space-y-2.5 text-xs">
            {product.conflictsJson.map((c, i) => (
              <div key={i} className="rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 space-y-1">
                <p className="font-semibold text-accent-amber">{c.label}</p>
                <p className="text-ink-primary font-mono">
                  {c.existingSource}: {c.existingValue ?? 'N/A'} vs. {c.incomingSource}: {c.incomingValue ?? 'N/A'}
                </p>
                <p className="text-[11px] text-ink-muted">
                  Recorded {new Date(c.detectedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </Collapsible>
      )}

      {/* Internet Research & Verified Sources */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Web research &amp; source history</h2>
            <p className="text-[11px] text-ink-muted mt-0.5">
              Searches public brand and regulator pages with clickable citations.
            </p>
          </div>
          <Button size="sm" loading={researchLoading} onClick={() => void handleResearch()}>
            <Globe className="h-3.5 w-3.5" /> Research online
          </Button>
        </div>

        {researchError && <ErrorState message={researchError} onRetry={() => void handleResearch()} />}

        {researchSummary && (
          <div className="rounded-control border border-border-subtle bg-bg p-3.5 space-y-2.5 text-xs">
            <p className="text-ink-primary whitespace-pre-wrap leading-relaxed">{researchSummary}</p>
            {researchCitations.length > 0 && (
              <div className="pt-2 border-t border-border-subtle space-y-1.5">
                <p className="font-semibold text-ink-secondary">Citations</p>
                {researchCitations.map((cit, i) => (
                  <a
                    key={`${cit.url}-${i}`}
                    href={cit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-accent-lime hover:underline break-all"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span>{cit.title || cit.url}</span>
                  </a>
                ))}
              </div>
            )}
            {researchAt && (
              <p className="text-[11px] text-ink-muted">
                Retrieved {new Date(researchAt).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {product.sources && product.sources.length > 0 && (
          <div className="divide-y divide-border-subtle/70 text-xs pt-1">
            {product.sources.map((src) => (
              <div key={src.id} className="py-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {src.sourceUrl ? (
                    <a
                      href={src.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent-lime hover:underline break-all"
                    >
                      <span>{src.sourceName}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <p className="font-medium text-ink-primary">{src.sourceName}</p>
                  )}
                  <p className="text-[11px] text-ink-muted mt-0.5 capitalize">
                    {src.sourceType.replace('_', ' ')}
                  </p>
                </div>
                <span className="text-[11px] text-ink-muted font-mono shrink-0">
                  {new Date(src.retrievedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

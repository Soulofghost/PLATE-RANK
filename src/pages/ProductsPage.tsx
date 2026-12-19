import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckSquare,
  Globe,
  History,
  Package,
  Scale,
  ScanBarcode,
  Search,
  Square,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { BarcodeScanner } from '../components/BarcodeScanner.tsx';
import { MealBuilderSheet } from '../components/MealBuilderSheet.tsx';
import { MyProductsPanel } from '../components/MyProductsPanel.tsx';
import { PacketScanReviewSheet } from '../components/PacketScanReviewSheet.tsx';
import { ProductCompareSheet } from '../components/ProductCompareSheet.tsx';
import { ProductPhoto } from '../components/ProductPhoto.tsx';
import { STUDIO_CATEGORY_CARDS } from '../lib/productImages.ts';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  SegmentedControl,
  Select,
  Skeleton,
} from '../components/ui/Primitives.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { useDebounce } from '../hooks/useDebounce.ts';
import { compressMealImage, type CompressedImage } from '../lib/imageCompress.ts';
import {
  computeProductNutritionViews,
  PRODUCT_CATEGORIES,
  VERIFICATION_LABELS,
} from '../lib/productAnalysis.ts';
import {
  confirmProductRecord,
  fetchFavoriteProducts,
  fetchMyProducts,
  fetchProductScanHistory,
  lookupProductBarcode,
  scanPacketPhotos,
  searchProducts,
  seedCuratedProducts,
  toggleFavoriteProduct,
} from '../services/api.ts';
import { userProductToTemplateIngredient } from '../lib/personalization.ts';
import type {
  MealTemplateIngredient,
  PackagedProduct,
  PacketOcrDraft,
  ProductScanRecord,
  UserProductRecord,
} from '../types/index.ts';

type ProductsTab = 'search' | 'my_products' | 'barcode' | 'ocr' | 'saved';
type PhotoSlot = 'front' | 'nutrition' | 'ingredients' | 'regulatory';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All products' },
  { value: 'high_protein', label: 'High protein' },
  { value: 'low_sugar', label: 'Low sugar' },
  { value: 'low_calorie', label: 'Low calorie' },
  { value: 'low_fat', label: 'Low fat' },
  { value: 'high_fiber', label: 'High fiber' },
  { value: 'low_sodium', label: 'Low sodium' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten_free', label: 'Gluten-free' },
];

const OCR_SLOTS: Array<{ slot: PhotoSlot; title: string; hint: string }> = [
  { slot: 'front', title: 'Front of pack', hint: 'Brand, product name, flavour, net qty' },
  { slot: 'nutrition', title: 'Nutrition facts', hint: 'Table per 100g/ml and per serving' },
  { slot: 'ingredients', title: 'Ingredients & allergens', hint: 'Full list & contains statement' },
  { slot: 'regulatory', title: 'FSSAI & back panel', hint: 'License no., MRP, batch, origin' },
];

function fmtMacro(v: number | null | undefined, suffix: string): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 'N/A';
  return `${Math.round(v * 10) / 10}${suffix}`;
}

export default function ProductsPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<ProductsTab>('search');

  // Search tab state
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [filter, setFilter] = useState('all');
  const [products, setProducts] = useState<PackagedProduct[]>([]);
  const [searchWarnings, setSearchWarnings] = useState<string[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOnlineLoading, setSearchOnlineLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  // Compare state
  const [compareMap, setCompareMap] = useState<Record<number, PackagedProduct>>({});
  const [compareOpen, setCompareOpen] = useState(false);

  // Barcode state
  const [barcodeBusy, setBarcodeBusy] = useState(false);
  const [barcodeMiss, setBarcodeMiss] = useState<string | null>(null);

  // Packet OCR state
  const [ocrPhotos, setOcrPhotos] = useState<Partial<Record<PhotoSlot, CompressedImage>>>({});
  const [barcodeHint, setBarcodeHint] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrDraft, setOcrDraft] = useState<PacketOcrDraft | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmSaving, setConfirmSaving] = useState(false);
  const fileRefs = useRef<Partial<Record<PhotoSlot, HTMLInputElement | null>>>({});

  // Saved & recent state
  const [favorites, setFavorites] = useState<PackagedProduct[]>([]);
  const [history, setHistory] = useState<ProductScanRecord[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);

  // My Products & Meal Builder state
  const [myProducts, setMyProducts] = useState<UserProductRecord[]>([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderTitle, setBuilderTitle] = useState('');
  const [builderIngredients, setBuilderIngredients] = useState<MealTemplateIngredient[]>([]);

  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const searchSeqRef = useRef(0);
  const debouncedQuery = useDebounce(query, 320);

  const runSearch = useCallback(
    async (
      online: boolean,
      overrides?: { q?: string; category?: string; filter?: string },
    ) => {
      const effectiveQ = (overrides?.q ?? query).trim();
      const effectiveCategory = overrides?.category ?? category;
      const effectiveFilter = overrides?.filter ?? filter;

      if (online && effectiveQ.length < 2) {
        showToast('Enter at least 2 characters to search online databases.', 'info');
        return;
      }

      const seq = ++searchSeqRef.current;
      if (online) setSearchOnlineLoading(true);
      else setSearchLoading(true);
      setSearchError(null);
      if (online) setSearchStatus('Searching Open Food Facts & USDA...');

      try {
        const res = await searchProducts({
          q: effectiveQ,
          category: effectiveCategory,
          filter: effectiveFilter,
          online,
        });
        if (seq !== searchSeqRef.current) return;
        const nextProducts = res.products ?? [];
        const nextWarnings = res.warnings ?? [];
        setProducts(nextProducts);
        setSearchWarnings(nextWarnings);
        setHasSearched(true);

        if (online) {
          const added = res.onlineAdded ?? 0;
          const matched = res.onlineMatched ?? 0;
          if (added > 0) {
            const msg = `Added ${added} new product${added === 1 ? '' : 's'} from online databases.`;
            setSearchStatus(msg);
            showToast(msg, 'success');
          } else if (matched > 0) {
            const msg = `Synced ${matched} online match${matched === 1 ? '' : 'es'} (already in catalog).`;
            setSearchStatus(msg);
            showToast(msg, 'info');
          } else if (nextWarnings.length === 0) {
            const msg = 'No extra online matches found for this query.';
            setSearchStatus(msg);
            showToast(msg, 'info');
          } else {
            setSearchStatus(null);
          }
        } else {
          setSearchStatus(null);
        }
      } catch (err) {
        if (seq !== searchSeqRef.current) return;
        const msg = err instanceof Error ? err.message : 'Failed to search products.';
        setSearchError(msg);
        setSearchStatus(null);
        if (online) showToast(msg, 'error');
      } finally {
        if (seq === searchSeqRef.current) {
          setSearchLoading(false);
          setSearchOnlineLoading(false);
        }
      }
    },
    [query, category, filter, showToast],
  );

  const loadSaved = useCallback(async () => {
    setSavedLoading(true);
    setSavedError(null);
    try {
      const [favs, scans] = await Promise.all([
        fetchFavoriteProducts(),
        fetchProductScanHistory(),
      ]);
      setFavorites(favs);
      setHistory(scans);
    } catch (err) {
      setSavedError(err instanceof Error ? err.message : 'Failed to load saved products.');
    } finally {
      setSavedLoading(false);
    }
  }, []);

  // Auto-run local catalog search when switching to Search tab, typing (debounced), or changing category/filter
  useEffect(() => {
    if (tab !== 'search') return;
    void runSearch(false, { q: debouncedQuery, category, filter });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, debouncedQuery, category, filter]);

  useEffect(() => {
    if (tab === 'saved') {
      void loadSaved();
    }
  }, [tab, loadSaved]);

  const handleBuildWithProduct = async (product: UserProductRecord) => {
    try {
      const list = await fetchMyProducts();
      setMyProducts(list);
    } catch {
      setMyProducts([product]);
    }
    setBuilderTitle(`My ${product.customName}`);
    setBuilderIngredients([userProductToTemplateIngredient(product)]);
    setBuilderOpen(true);
  };

  const compareList = Object.values(compareMap);

  const toggleCompare = (product: PackagedProduct) => {
    setCompareMap((prev) => {
      if (prev[product.id]) {
        const next = { ...prev };
        delete next[product.id];
        return next;
      }
      if (Object.keys(prev).length >= 4) {
        showToast('You can compare up to 4 products at a time.', 'info');
        return prev;
      }
      return { ...prev, [product.id]: product };
    });
  };

  const handleToggleFavorite = async (product: PackagedProduct) => {
    try {
      const nextFav = await toggleFavoriteProduct(product.id);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, isFavorite: nextFav } : p)),
      );
      setFavorites((prev) => {
        if (nextFav) {
          return prev.some((p) => p.id === product.id) ? prev : [{ ...product, isFavorite: true }, ...prev];
        }
        return prev.filter((p) => p.id !== product.id);
      });
      showToast(nextFav ? 'Saved to favorite products.' : 'Removed from favorites.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update favorite.', 'error');
    }
  };

  const handleBarcodeDetected = async (code: string) => {
    setBarcodeBusy(true);
    setBarcodeMiss(null);
    try {
      const res = await lookupProductBarcode(code);
      if (res.found && res.product) {
        showToast(`Found ${res.product.productName}.`, 'success');
        navigate(`/products/${res.product.id}`);
        return;
      }
      setBarcodeMiss(code);
      showToast(res.error || 'Product not found in databases. Try Packet OCR.', 'info');
    } catch (err) {
      setBarcodeMiss(code);
      showToast(err instanceof Error ? err.message : 'Barcode lookup failed.', 'error');
    } finally {
      setBarcodeBusy(false);
    }
  };

  const handleSlotFile = async (slot: PhotoSlot, file: File | undefined) => {
    if (!file) return;
    setOcrError(null);
    try {
      const compressed = await compressMealImage(file);
      setOcrPhotos((prev) => ({ ...prev, [slot]: compressed }));
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : 'Could not process image.');
    }
  };

  const handleExtractPacket = async () => {
    const entries = (Object.entries(ocrPhotos) as Array<[PhotoSlot, CompressedImage]>).filter(
      ([, img]) => Boolean(img?.base64),
    );
    if (entries.length === 0) {
      setOcrError('Upload at least one clear packet photo first.');
      return;
    }
    setOcrLoading(true);
    setOcrError(null);
    try {
      const res = await scanPacketPhotos({
        images: entries.map(([slot, img]) => ({
          slot,
          imageBase64: img.base64,
          mimeType: img.mimeType,
        })),
        barcodeHint: barcodeHint.trim() || undefined,
      });
      setOcrDraft(res.draft);
      setReviewOpen(true);
      showToast('Packet label extracted — review and confirm before saving.', 'info');
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : 'Failed to extract label details.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleConfirmPacket = async (payload: Record<string, unknown>) => {
    setConfirmSaving(true);
    try {
      const saved = await confirmProductRecord(payload);
      setReviewOpen(false);
      setOcrDraft(null);
      setOcrPhotos({});
      setBarcodeHint('');
      showToast('Verified product saved.', 'success');
      navigate(`/products/${saved.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product.', 'error');
    } finally {
      setConfirmSaving(false);
    }
  };

  const renderProductCard = (product: PackagedProduct) => {
    const views = computeProductNutritionViews(product);
    const inCompare = Boolean(compareMap[product.id]);
    const refNutrition = Object.values(views.perServing).some((v) => typeof v === 'number')
      ? views.perServing
      : views.per100;
    const refLabel = Object.values(views.perServing).some((v) => typeof v === 'number')
      ? 'per srv'
      : 'per 100g';

    return (
      <Card
        key={product.id}
        className={`group p-3.5 sm:p-4 flex gap-3.5 items-stretch transition-colors ${
          inCompare
            ? 'border-accent-lime/55 bg-accent-lime/[0.03]'
            : 'hover:border-border-strong'
        }`}
      >
        <Link
          to={`/products/${product.id}`}
          className="h-20 w-20 sm:h-[84px] sm:w-[84px] rounded-control border border-border-subtle bg-bg overflow-hidden shrink-0 self-center"
        >
          <ProductPhoto
            src={product.productImagesJson?.[0]}
            alt={product.productName}
            category={product.category}
            brand={product.brand}
            className="group-hover:scale-[1.04]"
          />
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/products/${product.id}`} className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink-primary truncate group-hover:text-accent-lime transition-colors leading-snug">
                {product.productName}
              </p>
              <p className="text-xs text-ink-secondary truncate mt-0.5">
                {[product.brand, product.flavour, product.netQuantity ? `${product.netQuantity}${product.quantityUnit ?? ''}` : null]
                  .filter(Boolean)
                  .join(' · ') || 'Packaged product'}
              </p>
            </Link>

            <div className="flex items-center shrink-0 -mr-1 -mt-1">
              <button
                type="button"
                onClick={() => void handleToggleFavorite(product)}
                aria-label={product.isFavorite ? 'Remove favorite' : 'Add favorite'}
                className="h-9 w-9 flex items-center justify-center rounded-control text-ink-muted hover:text-accent-amber hover:bg-bg-elevated transition-colors"
              >
                <Star className={`h-4 w-4 ${product.isFavorite ? 'fill-accent-amber text-accent-amber' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                aria-label={inCompare ? 'Remove from comparison' : 'Add to comparison'}
                className={`h-9 w-9 flex items-center justify-center rounded-control hover:bg-bg-elevated transition-colors ${
                  inCompare ? 'text-accent-lime' : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {inCompare ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] pt-1.5 border-t border-border-subtle/70">
            <span className="font-mono tabular-nums text-ink-primary">
              {fmtMacro(refNutrition.kcal, ' kcal')} · P {fmtMacro(refNutrition.protein_g, 'g')} · C{' '}
              {fmtMacro(refNutrition.carbs_g, 'g')} · F {fmtMacro(refNutrition.fat_g, 'g')}{' '}
              <span className="text-ink-muted">({refLabel})</span>
            </span>
            <span className="text-ink-muted truncate">
              {VERIFICATION_LABELS[product.verificationStatus] ?? product.verificationStatus}
            </span>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">Products</h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Scan labels, verify ingredients &amp; FSSAI details, and compare packaged foods
          </p>
        </div>
        {compareList.length > 0 && (
          <Button
            size="sm"
            variant={compareList.length >= 2 ? 'primary' : 'secondary'}
            disabled={compareList.length < 2}
            onClick={() => setCompareOpen(true)}
          >
            <Scale className="h-3.5 w-3.5" /> Compare ({compareList.length})
          </Button>
        )}
      </div>

      <SegmentedControl<ProductsTab>
        className="w-full overflow-x-auto"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'search', label: 'Search' },
          { value: 'my_products', label: 'My Products' },
          { value: 'barcode', label: 'Barcode' },
          { value: 'ocr', label: 'Packet OCR' },
          { value: 'saved', label: 'Saved' },
        ]}
      />

      {tab === 'my_products' && (
        <MyProductsPanel onBuildWithProduct={(p) => void handleBuildWithProduct(p)} />
      )}

      {tab === 'search' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(false);
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <div className="flex-1 min-w-0">
                <Input
                  placeholder="Search whey, oats, peanut butter, brand..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  variant="secondary"
                  loading={searchLoading}
                  disabled={searchOnlineLoading}
                >
                  <Search className="h-4 w-4" /> Search
                </Button>
                <Button
                  type="button"
                  loading={searchOnlineLoading}
                  disabled={searchLoading}
                  onClick={() => void runSearch(true)}
                >
                  <Globe className="h-4 w-4" /> Online
                </Button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              <Select
                label="Nutrition / dietary filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          {/* Studio Category Showcase */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {STUDIO_CATEGORY_CARDS.map((card) => {
              const active = category === card.categoryValue;
              return (
                <button
                  key={card.categoryValue}
                  type="button"
                  onClick={() => setCategory((prev) => (prev === card.categoryValue ? '' : card.categoryValue))}
                  className={`group relative aspect-[4/3] rounded-card overflow-hidden border text-left transition-colors focus-visible:outline-none ${
                    active
                      ? 'border-accent-lime ring-1 ring-accent-lime/50'
                      : 'border-border-subtle hover:border-border-strong'
                  }`}
                >
                  <img
                    src={card.image}
                    alt={card.label}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <span
                    className={`absolute bottom-2.5 left-3 right-3 text-xs font-semibold leading-tight truncate ${
                      active ? 'text-accent-lime' : 'text-ink-primary'
                    }`}
                  >
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>

          {searchStatus && (
            <p className="text-xs text-accent-lime px-0.5">{searchStatus}</p>
          )}

          {searchWarnings.length > 0 && (
            <div className="rounded-control border border-accent-amber/40 bg-accent-amber/10 px-3.5 py-2.5 text-xs text-accent-amber space-y-1">
              {searchWarnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          )}

          {searchError && <ErrorState message={searchError} onRetry={() => void runSearch(false)} />}

          {(searchLoading || searchOnlineLoading) && products.length === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          )}

          {!searchLoading && !searchOnlineLoading && !searchError && products.length === 0 && (
            <EmptyState
              icon={Package}
              title="No matching packaged products"
              description="Load our curated Indian brand catalog, search Open Food Facts & USDA online, or scan your packet."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    size="sm"
                    loading={seedingCatalog}
                    onClick={async () => {
                      setSeedingCatalog(true);
                      try {
                        const r = await seedCuratedProducts();
                        showToast(
                          r.inserted > 0
                            ? `Added ${r.inserted} popular Indian products.`
                            : 'Popular Indian products are already loaded.',
                          'success',
                        );
                        setQuery('');
                        setCategory('');
                        setFilter('all');
                        void runSearch(false, { q: '', category: '', filter: 'all' });
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Could not load catalog.', 'error');
                      } finally {
                        setSeedingCatalog(false);
                      }
                    }}
                  >
                    <Package className="h-3.5 w-3.5" /> Load Indian brands
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => void runSearch(true)}>
                    <Globe className="h-3.5 w-3.5" /> Search online
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setTab('ocr')}>
                    <Camera className="h-3.5 w-3.5" /> Scan packet
                  </Button>
                </div>
              }
            />
          )}

          {products.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-0.5">
                <span className="font-mono tabular-nums">
                  {products.length} product{products.length === 1 ? '' : 's'}
                  {category ? ` · ${category}` : ''}
                </span>
                <span>Select 2–4 products to compare side by side</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {products.map(renderProductCard)}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'barcode' && (
        <Card className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <ScanBarcode className="h-5 w-5 text-accent-lime shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Barcode &amp; GTIN lookup</h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Checks your local cache first, then Open Food Facts (India) and USDA Branded Foods.
              </p>
            </div>
          </div>

          <BarcodeScanner onDetected={(code) => void handleBarcodeDetected(code)} busy={barcodeBusy} />

          {barcodeMiss && (
            <div className="rounded-control border border-border-subtle bg-bg p-3.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-secondary">
                Barcode <span className="font-mono text-ink-primary">{barcodeMiss}</span> was not found in connected databases.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setBarcodeHint(barcodeMiss);
                  setTab('ocr');
                }}
              >
                <Camera className="h-3.5 w-3.5" /> Scan packet label
              </Button>
            </div>
          )}
        </Card>
      )}

      {tab === 'ocr' && (
        <Card className="p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Multi-photo packet label scan</h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Upload 1–4 photos of the packet. You will review and confirm every extracted field before it is saved.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OCR_SLOTS.map(({ slot, title, hint }) => {
              const photo = ocrPhotos[slot];
              return (
                <div
                  key={slot}
                  className="rounded-card border border-border-subtle bg-bg p-3 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink-primary">{title}</p>
                      <p className="text-[11px] text-ink-muted mt-0.5">{hint}</p>
                    </div>
                    {photo && (
                      <button
                        type="button"
                        aria-label={`Remove ${title}`}
                        onClick={() =>
                          setOcrPhotos((prev) => {
                            const next = { ...prev };
                            delete next[slot];
                            return next;
                          })
                        }
                        className="p-1 text-ink-muted hover:text-accent-coral"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {photo ? (
                    <img
                      src={photo.dataUrl}
                      alt={title}
                      className="h-32 w-full object-cover rounded-control border border-border-subtle"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRefs.current[slot]?.click()}
                      className="h-24 w-full rounded-control border border-dashed border-border-subtle bg-bg-elevated/50 hover:border-accent-lime/50 flex flex-col items-center justify-center gap-1.5 text-ink-muted hover:text-ink-primary transition-colors"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-[11px] font-medium">Add photo</span>
                    </button>
                  )}

                  <input
                    ref={(el) => {
                      fileRefs.current[slot] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleSlotFile(slot, f);
                    }}
                  />
                </div>
              );
            })}
          </div>

          <Input
            label="Optional barcode hint"
            placeholder="e.g. 8901234567890"
            value={barcodeHint}
            onChange={(e) => setBarcodeHint(e.target.value)}
            inputMode="numeric"
          />

          {ocrError && <p className="text-xs text-accent-coral">{ocrError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-ink-muted">
              Compressed to max 1024px · nothing saves until you confirm
            </span>
            <Button
              loading={ocrLoading}
              disabled={Object.keys(ocrPhotos).length === 0}
              onClick={() => void handleExtractPacket()}
            >
              <Camera className="h-4 w-4" /> Extract label details
            </Button>
          </div>
        </Card>
      )}

      {tab === 'saved' && (
        <div className="space-y-5">
          {savedError && <ErrorState message={savedError} onRetry={() => void loadSaved()} />}

          {savedLoading && (
            <div className="space-y-2.5">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          )}

          {!savedLoading && !savedError && (
            <>
              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                  <Star className="h-4 w-4 text-accent-amber" /> Favorites · {favorites.length}
                </h2>
                {favorites.length === 0 ? (
                  <Card className="p-4 text-xs text-ink-secondary">
                    No favorite products yet. Tap the star icon on any product to pin it here.
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{favorites.map(renderProductCard)}</div>
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                  <History className="h-4 w-4 text-ink-secondary" /> Recent scans · {history.length}
                </h2>
                {history.length === 0 ? (
                  <Card className="p-4 text-xs text-ink-secondary">
                    Scan a barcode or upload a packet photo to see your history here.
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {history.map((scan) => (
                      <Card key={scan.id} className="p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          {scan.product ? (
                            <Link
                              to={`/products/${scan.product.id}`}
                              className="text-sm font-medium text-ink-primary hover:text-accent-lime truncate block"
                            >
                              {scan.product.productName}
                            </Link>
                          ) : (
                            <p className="text-sm font-medium text-ink-secondary truncate">
                              {scan.barcode ? `Barcode ${scan.barcode}` : 'Unmatched scan'}
                            </p>
                          )}
                          <p className="text-[11px] text-ink-muted mt-0.5">
                            {scan.scanMethod === 'packet_ocr' ? 'Packet OCR' : 'Barcode lookup'} ·{' '}
                            {new Date(scan.scannedAt).toLocaleDateString()}
                          </p>
                        </div>
                        {scan.product && (
                          <Link to={`/products/${scan.product.id}`}>
                            <Button size="sm" variant="secondary">
                              View
                            </Button>
                          </Link>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {compareList.length >= 2 && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-30">
          <Button onClick={() => setCompareOpen(true)} className="shadow-lg">
            <Scale className="h-4 w-4" /> Compare {compareList.length} products
          </Button>
        </div>
      )}

      <PacketScanReviewSheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        draft={ocrDraft}
        frontImageDataUrl={ocrPhotos.front?.thumbnailDataUrl ?? null}
        nutritionImageDataUrl={ocrPhotos.nutrition?.thumbnailDataUrl ?? null}
        ingredientImageDataUrl={ocrPhotos.ingredients?.thumbnailDataUrl ?? null}
        saving={confirmSaving}
        onConfirm={handleConfirmPacket}
      />

      <ProductCompareSheet
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        products={compareList}
        goalType={profile?.goalType ?? 'recomp'}
        userAllergies={profile?.allergiesJson ?? []}
        onRemove={(id) =>
          setCompareMap((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          })
        }
      />

      <MealBuilderSheet
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        userProducts={myProducts}
        initialTitle={builderTitle}
        initialIngredients={builderIngredients}
        onLogged={() => {
          showToast('Meal logged from My Products.', 'success');
          navigate('/');
        }}
      />
    </div>
  );
}

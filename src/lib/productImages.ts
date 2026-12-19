import wheyImg from '../assets/images/prod_whey_protein_1797674796258.jpg';
import peanutButterImg from '../assets/images/prod_peanut_butter_1797674795248.jpg';
import oatsImg from '../assets/images/prod_oats_cereal_1797674796031.jpg';
import proteinBarImg from '../assets/images/prod_protein_bar_1797674796275.jpg';
import dairyYogurtImg from '../assets/images/prod_dairy_yogurt_1797674797209.jpg';
import supplementImg from '../assets/images/prod_supplement_tub_1797674797684.jpg';

export const PRODUCT_STUDIO_IMAGES = {
  whey: wheyImg,
  peanutButter: peanutButterImg,
  oats: oatsImg,
  proteinBar: proteinBarImg,
  dairy: dairyYogurtImg,
  supplement: supplementImg,
} as const;

export interface StudioCategoryCard {
  label: string;
  categoryValue: string;
  image: string;
}

export const STUDIO_CATEGORY_CARDS: StudioCategoryCard[] = [
  { label: 'Whey & Protein', categoryValue: 'Protein powder', image: wheyImg },
  { label: 'Peanut Butter', categoryValue: 'Peanut butter', image: peanutButterImg },
  { label: 'Oats & Cereal', categoryValue: 'Oats & cereal', image: oatsImg },
  { label: 'Bars & Snacks', categoryValue: 'Protein bar', image: proteinBarImg },
  { label: 'Dairy & Yogurt', categoryValue: 'Dairy & yogurt', image: dairyYogurtImg },
  { label: 'Supplements', categoryValue: 'Creatine & supplement', image: supplementImg },
];

export function getProductStudioFallback(meta: {
  productName?: string | null;
  category?: string | null;
  brand?: string | null;
}): string {
  const hay = `${meta.productName ?? ''} ${meta.category ?? ''} ${meta.brand ?? ''}`.toLowerCase();

  if (/(peanut|nut butter|almond butter|cashew butter|spread|tahini)/.test(hay)) {
    return peanutButterImg;
  }
  if (/(oat|muesli|granola|cereal|porridge|cornflake|bran|millet)/.test(hay)) {
    return oatsImg;
  }
  if (/(bar|cookie|biscuit|wafer|chip|crisp|puff|cracker|brownie|bite)/.test(hay)) {
    return proteinBarImg;
  }
  if (/(yogurt|yoghurt|curd|dahi|paneer|milk|cheese|kefir|lassi|dairy|buttermilk)/.test(hay)) {
    return dairyYogurtImg;
  }
  if (/(creatine|electrolyte|ors|bcaa|eaa|pre-workout|preworkout|glutamine|vitamin|omega|capsule|tablet|hydration)/.test(hay)) {
    return supplementImg;
  }
  if (/(whey|protein|isolate|concentrate|casein|gainer|mass|shake)/.test(hay)) {
    return wheyImg;
  }
  return supplementImg;
}

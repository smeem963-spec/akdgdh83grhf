import identifiers from '../../content/jarir-identifiers.mjs';
import specifications from '../../content/jarir-specifications.mjs';
import warranty from '../../content/jarir-warranty.mjs';
import { normalizeCopy } from './translation-source.mjs';

export const specificationFields = specifications.fields;
export const warrantyFields = warranty.fields;

export function specificationRecord(product) {
 const record = specifications.products[product.slug];
 return record?.status === 'verified' && record.productName === product.name
  && record.values?.sku === record.sku && record.values?.mpn === record.manufacturerNumber ? record : null;
}

export function warrantyValues(product) {
 const record = warranty.products[product.slug];
 const identity = identifiers[product.slug];
 return record?.status === 'verified' && record.productName === product.name
  && identity?.sku === record.sku && identity?.manufacturerNumber === record.manufacturerNumber ? record.values : null;
}

export function detailValue(values, key, { link = false } = {}) {
 const value = values?.[key];
 if (value == null) return '';
 const normalized = normalizeCopy(value);
 if (!normalized || /^(?:[-–—]+|n\/?a|not (?:available|specified)(?: from a verified source)?|unknown|غير (?:متاح|متوفر|محدد)ة?(?: من مصدر موثق)?|لم تتوفر مواصفات موثقة.*)\.?$/i.test(normalized)) return '';
 if (link && (!URL.canParse(value) || new URL(value).protocol !== 'https:')) return '';
 return value;
}

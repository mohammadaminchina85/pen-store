const { getDb } = require('../database/db');
const { errors } = require('../utils/errors');
const { slugify } = require('../utils/helpers');

/**
 * گزینه‌های سفارشی‌سازی: رنگ بدنه، رنگ جوهر و تعداد برگ.
 * - product_options: گروه گزینه برای هر محصول
 * - product_option_values: مقدارهای هر گروه با اختلاف قیمت
 * - cart_item_options: انتخاب مشتری در سبد
 * - order_item_options: Snapshot انتخاب در سفارش
 */

function groupValues(optionRows, valueRows) {
  const byOption = new Map();
  for (const value of valueRows) {
    if (!byOption.has(value.option_id)) byOption.set(value.option_id, []);
    byOption.get(value.option_id).push(value);
  }
  return optionRows.map((option) => ({
    ...option,
    values: byOption.get(option.id) || [],
  }));
}

function listForProduct(productId, { includeInactive = false } = {}) {
  const db = getDb();
  const optionRows = db
    .prepare('SELECT * FROM product_options WHERE product_id = ? ORDER BY sort_order, id')
    .all(productId);
  if (optionRows.length === 0) return [];

  const placeholders = optionRows.map(() => '?').join(',');
  const valueRows = db
    .prepare(
      `SELECT * FROM product_option_values
       WHERE option_id IN (${placeholders}) ${includeInactive ? '' : 'AND is_active = 1'}
       ORDER BY sort_order, id`
    )
    .all(...optionRows.map((option) => option.id));

  return groupValues(optionRows, valueRows);
}

function listForProducts(productIds) {
  const ids = [...new Set(productIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
  const result = new Map();
  if (ids.length === 0) return result;

  const db = getDb();
  const placeholders = ids.map(() => '?').join(',');
  const optionRows = db
    .prepare(
      `SELECT * FROM product_options
       WHERE product_id IN (${placeholders})
       ORDER BY product_id, sort_order, id`
    )
    .all(...ids);
  if (optionRows.length === 0) return result;

  const valueRows = db
    .prepare(
      `SELECT * FROM product_option_values
       WHERE option_id IN (${optionRows.map(() => '?').join(',')}) AND is_active = 1
       ORDER BY sort_order, id`
    )
    .all(...optionRows.map((option) => option.id));

  const valuesByOption = new Map();
  for (const value of valueRows) {
    if (!valuesByOption.has(value.option_id)) valuesByOption.set(value.option_id, []);
    valuesByOption.get(value.option_id).push(value);
  }

  for (const option of optionRows) {
    if (!result.has(option.product_id)) result.set(option.product_id, []);
    result.get(option.product_id).push({
      ...option,
      values: valuesByOption.get(option.id) || [],
    });
  }
  return result;
}

/**
 * انتخاب مشتری را فقط با شناسه‌ها اعتبارسنجی می‌کنم.
 * قیمت و برچسب را کلاینت نمی‌فرستد؛ همه از دیتابیس می‌خوانم.
 */
function validateSelection(db, productId, optionValueIds = []) {
  const options = listForProduct(productId);
  const ids = [...new Set((optionValueIds || []).map(Number))];

  if (options.length === 0) {
    if (ids.length > 0) {
      throw errors.validation('این محصول گزینه سفارشی‌سازی ندارد.');
    }
    return { selections: [], priceDelta: 0, variantKey: '' };
  }

  const valueIndex = new Map();
  for (const option of options) {
    for (const value of option.values) {
      valueIndex.set(value.id, { option, value });
    }
  }

  const selectedByOption = new Map();
  for (const id of ids) {
    const match = valueIndex.get(id);
    if (!match) {
      throw errors.validation('یکی از گزینه‌های انتخاب‌شده برای این محصول معتبر نیست.');
    }
    if (selectedByOption.has(match.option.id)) {
      throw errors.validation(`برای «${match.option.name}» فقط یک مقدار قابل انتخاب است.`);
    }
    selectedByOption.set(match.option.id, match);
  }

  for (const option of options) {
    if (option.is_required === 1 && !selectedByOption.has(option.id)) {
      throw errors.validation(`انتخاب «${option.name}» الزامی است.`, [
        { field: 'optionValueIds', message: `انتخاب «${option.name}» الزامی است.` },
      ]);
    }
  }

  const selections = options
    .filter((option) => selectedByOption.has(option.id))
    .map((option) => {
      const { value } = selectedByOption.get(option.id);
      return {
        option_id: option.id,
        option_name: option.name,
        option_slug: option.slug,
        option_kind: option.kind,
        option_value_id: value.id,
        value_label: value.label,
        value: value.value,
        color_hex: value.color_hex,
        price_delta: value.price_delta,
        sort_order: option.sort_order,
      };
    });

  const priceDelta = selections.reduce((sum, item) => sum + item.price_delta, 0);
  return {
    selections,
    priceDelta,
    variantKey: variantKeyFromSelections(selections),
  };
}

function variantKeyFromSelections(selections) {
  return selections
    .map((item) => `${item.option_id}:${item.option_value_id}`)
    .sort()
    .join('|');
}

/** گزینه‌های انتخاب‌شده برای چند قلم در سبد خرید را برمی‌گردانم. */
function getForCartItems(cartItemIds) {
  const ids = [...new Set((cartItemIds || []).map(Number).filter(Boolean))];
  const result = new Map();
  if (ids.length === 0) return result;

  const rows = getDb()
    .prepare(
      `SELECT cio.cart_item_id, po.id AS option_id, po.name AS option_name,
              po.kind AS option_kind, po.sort_order,
              pov.id AS option_value_id, pov.label AS value_label,
              pov.value, pov.color_hex, pov.price_delta
       FROM cart_item_options cio
       JOIN product_options po ON po.id = cio.option_id
       JOIN product_option_values pov ON pov.id = cio.option_value_id
       WHERE cio.cart_item_id IN (${ids.map(() => '?').join(',')})
       ORDER BY po.sort_order, po.id`
    )
    .all(...ids);

  for (const row of rows) {
    if (!result.has(row.cart_item_id)) result.set(row.cart_item_id, []);
    result.get(row.cart_item_id).push(row);
  }
  return result;
}

/** Snapshot گزینه‌های ثبت‌شده در اقلام سفارش را برمی‌گردانم. */
function getForOrderItems(orderItemIds) {
  const ids = [...new Set((orderItemIds || []).map(Number).filter(Boolean))];
  const result = new Map();
  if (ids.length === 0) return result;

  const rows = getDb()
    .prepare(
      `SELECT order_item_id, option_id, option_value_id, option_name,
              value_label, value_hex, price_delta, sort_order
       FROM order_item_options
       WHERE order_item_id IN (${ids.map(() => '?').join(',')})
       ORDER BY sort_order, id`
    )
    .all(...ids);

  for (const row of rows) {
    if (!result.has(row.order_item_id)) result.set(row.order_item_id, []);
    result.get(row.order_item_id).push(row);
  }
  return result;
}

function uniqueValue(base, used) {
  let value = base || 'value';
  let i = 2;
  while (used.has(value)) {
    value = `${base}-${i}`;
    i += 1;
  }
  used.add(value);
  return value;
}

/** گزینه‌های یک محصول را کامل جایگزین می‌کند. باید داخل تراکنش صدا زده شود. */
function replaceForProduct(db, productId, options = []) {
  db.prepare('DELETE FROM product_options WHERE product_id = ?').run(productId);

  const insertOption = db.prepare(
    `INSERT INTO product_options (product_id, name, slug, kind, is_required, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertValue = db.prepare(
    `INSERT INTO product_option_values
       (option_id, label, value, color_hex, price_delta, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, 1, ?)`
  );

  const usedSlugs = new Set();
  options.forEach((group, groupIndex) => {
    const baseSlug = slugify(group.slug || group.name) || group.kind || `option-${groupIndex + 1}`;
    const slug = uniqueValue(baseSlug, usedSlugs);
    const optionId = insertOption.run(
      productId,
      group.name.trim(),
      slug,
      group.kind,
      group.isRequired === false ? 0 : 1,
      groupIndex
    ).lastInsertRowid;

    const usedValues = new Set();
    (group.values || []).forEach((item, valueIndex) => {
      const baseValue = item.value && item.value.trim() ? item.value.trim() : slugify(item.label) || `v${valueIndex + 1}`;
      const value = uniqueValue(baseValue, usedValues);
      insertValue.run(
        optionId,
        item.label.trim(),
        value,
        item.colorHex || null,
        item.priceDelta || 0,
        valueIndex
      );
    });
  });

  return listForProduct(productId);
}

function signature(options = []) {
  return JSON.stringify(
    options.map((group) => ({
      name: group.name.trim(),
      slug: group.slug || '',
      kind: group.kind,
      isRequired: group.isRequired !== false,
      values: (group.values || []).map((value) => ({
        label: value.label.trim(),
        value: value.value || '',
        colorHex: value.colorHex || '',
        priceDelta: Number(value.priceDelta) || 0,
      })),
    }))
  );
}

function signatureFromRows(options = []) {
  return JSON.stringify(
    options.map((group) => ({
      name: group.name,
      slug: group.slug,
      kind: group.kind,
      isRequired: group.is_required === 1,
      values: (group.values || []).map((value) => ({
        label: value.label,
        value: value.value,
        colorHex: value.color_hex || '',
        priceDelta: Number(value.price_delta) || 0,
      })),
    }))
  );
}

module.exports = {
  listForProduct,
  listForProducts,
  validateSelection,
  variantKeyFromSelections,
  getForCartItems,
  getForOrderItems,
  replaceForProduct,
  signature,
  signatureFromRows,
};

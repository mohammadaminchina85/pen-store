const { sendOk, asyncHandler, pagination } = require('../utils/http');
const { errors } = require('../utils/errors');
const productModel = require('../models/product.model');

function parseFilters(query) {
  const { page, limit } = pagination(query);
  return {
    q: typeof query.q === 'string' ? query.q.trim().slice(0, 80) : '',
    category: typeof query.category === 'string' ? query.category.trim() : '',
    minPrice: query.minPrice !== undefined && query.minPrice !== '' ? Number(query.minPrice) : NaN,
    maxPrice: query.maxPrice !== undefined && query.maxPrice !== '' ? Number(query.maxPrice) : NaN,
    sort: typeof query.sort === 'string' ? query.sort : 'newest',
    featured: query.featured === '1' || query.featured === 'true',
    inStock: query.inStock === '1' || query.inStock === 'true',
    page,
    limit,
  };
}

const list = asyncHandler(async (req, res) => {
  const filters = parseFilters(req.query);
  const result = productModel.list(filters);
  return sendOk(res, {
    items: result.items,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});

const home = asyncHandler(async (req, res) => {
  const featured = productModel.list({ featured: true, sort: 'popular', limit: 4 });
  const newest = productModel.list({ sort: 'newest', limit: 4 });
  const popular = productModel.list({ sort: 'popular', limit: 4 });
  const categories = productModel.categoriesWithCounts();
  const priceRange = productModel.priceRange();
  return sendOk(res, {
    featured: featured.items,
    newest: newest.items,
    popular: popular.items,
    categories,
    priceRange,
  });
});

const detail = asyncHandler(async (req, res) => {
  const product = productModel.findByIdOrSlug(req.params.id);
  if (!product) throw errors.notFound('محصول موردنظر یافت نشد.');
  return sendOk(res, { product });
});

const categories = asyncHandler(async (req, res) => {
  return sendOk(res, {
    categories: productModel.categoriesWithCounts(),
    priceRange: productModel.priceRange(),
  });
});

module.exports = { list, home, detail, categories };

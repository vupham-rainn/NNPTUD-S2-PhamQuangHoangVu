const express = require('express');
const router = express.Router();
const { generateSlug } = require('../utils/titleHandler');
const { validatePagination } = require('../utils/IdHandler');

// GIẢ LẬP DATA (nếu chưa dùng DB)
let products = [];

/**
 * GET /products?page=&limit=&minPrice=&maxPrice=
 */
router.get('/', (req, res) => {
  let { page = 1, limit = 10, minPrice, maxPrice } = req.query;

  // 1. Validate page & limit
  const pagination = validatePagination(page, limit);
  if (!pagination) {
    return res.status(400).json({
      message: 'page và limit phải là số nguyên dương'
    });
  }

  ({ page, limit } = pagination);

  // 2. Validate price
  if (minPrice !== undefined && maxPrice !== undefined) {
    minPrice = Number(minPrice);
    maxPrice = Number(maxPrice);

    if (maxPrice < minPrice) {
      return res.status(400).json({
        message: 'maxPrice phải >= minPrice'
      });
    }
  }

  let result = [...products];

  if (minPrice !== undefined && maxPrice !== undefined) {
    result = result.filter(
      p => p.price >= minPrice && p.price <= maxPrice
    );
  }

  const start = (page - 1) * limit;
  const end = start + limit;

  res.json(result.slice(start, end));
});

/**
 * GET /products/:slug (check equal)
 */
router.get('/:slug', (req, res) => {
  const { slug } = req.params;

  const product = products.find(p => p.slug === slug);

  if (!product) {
    return res.status(404).json({
      message: 'Không tìm thấy sản phẩm'
    });
  }

  res.json(product);
});

/**
 * POST /products
 */
router.post('/', (req, res) => {
  const { title, price, description } = req.body;

  // 1. Không được để trống
  if (!title || !price || !description) {
    return res.status(400).json({
      message: 'Không được để trống các trường'
    });
  }

  // 2. Price phải là số
  if (isNaN(price) || Number(price) <= 0) {
    return res.status(400).json({
      message: 'Price phải là số hợp lệ'
    });
  }

  // 3. Tạo slug
  const slug = generateSlug(title);

  const newProduct = {
    id: products.length + 1,
    title,
    slug,
    price: Number(price),
    description
  };

  products.push(newProduct);

  res.status(201).json(newProduct);
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { queryAll, queryOne, runSql } = require('../database');

/**
 * @api {get} /api/equipment Get All Equipment
 * @apiName GetAllEquipment
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Retrieve a list of all gym equipment. Supports optional filtering by category, condition, and search term.
 *
 * @apiQuery {String} [category] Filter by category (e.g. "Cardio", "Strength")
 * @apiQuery {String} [condition] Filter by condition (New, Excellent, Good, Fair, Poor)
 * @apiQuery {String} [search] Search by name or brand
 * @apiQuery {String} [sort] Sort field (name, price, category, brand). Default: name
 * @apiQuery {String} [order] Sort order (asc, desc). Default: asc
 *
 * @apiSuccess {Boolean} success Indicates the request was successful
 * @apiSuccess {Number} count Number of equipment items returned
 * @apiSuccess {Object[]} data List of equipment items
 * @apiSuccess {Number} data.id Equipment ID
 * @apiSuccess {String} data.name Equipment name
 * @apiSuccess {String} data.category Equipment category
 * @apiSuccess {String} data.brand Equipment brand
 * @apiSuccess {String} data.model Equipment model
 * @apiSuccess {String} data.description Equipment description
 * @apiSuccess {String} data.condition Equipment condition
 * @apiSuccess {Number} data.quantity Quantity in stock
 * @apiSuccess {Number} data.price Purchase price
 * @apiSuccess {String} data.purchase_date Date of purchase
 * @apiSuccess {String} data.location Location in the gym
 * @apiSuccess {String} data.image_url URL to equipment image
 * @apiSuccess {String} data.created_at Creation timestamp
 * @apiSuccess {String} data.updated_at Last update timestamp
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "success": true,
 *       "count": 25,
 *       "data": [{ "id": 1, "name": "Commercial Treadmill", ... }]
 *     }
 */
router.get('/', (req, res, next) => {
  try {
    const { category, condition, search, sort, order } = req.query;

    let sql = 'SELECT * FROM equipment WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (condition) {
      sql += ' AND condition = ?';
      params.push(condition);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR brand LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Sorting
    const allowedSortFields = ['name', 'price', 'category', 'brand', 'created_at', 'quantity'];
    const sortField = allowedSortFields.includes(sort) ? sort : 'name';
    const sortOrder = order === 'desc' ? 'DESC' : 'ASC';
    sql += ` ORDER BY ${sortField} ${sortOrder}`;

    const equipment = queryAll(sql, params);

    res.json({
      success: true,
      count: equipment.length,
      data: equipment
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @api {get} /api/equipment/categories Get Equipment Categories
 * @apiName GetCategories
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Retrieve a list of all unique equipment categories.
 *
 * @apiSuccess {Boolean} success Indicates the request was successful
 * @apiSuccess {String[]} data List of category names
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "success": true,
 *       "data": ["Accessories", "Bodyweight", "Cardio", "Free Weights", "Functional", "Recovery", "Strength"]
 *     }
 */
router.get('/categories', (req, res, next) => {
  try {
    const categories = queryAll('SELECT DISTINCT category FROM equipment ORDER BY category');
    res.json({
      success: true,
      data: categories.map(c => c.category)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @api {get} /api/equipment/:id Get Equipment by ID
 * @apiName GetEquipmentById
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Retrieve a single equipment item by its ID.
 *
 * @apiParam {Number} id Equipment unique ID
 *
 * @apiSuccess {Boolean} success Indicates the request was successful
 * @apiSuccess {Object} data Equipment item details
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "success": true,
 *       "data": { "id": 1, "name": "Commercial Treadmill", "category": "Cardio", ... }
 *     }
 *
 * @apiError {Boolean} success false
 * @apiError {String} error Error message
 *
 * @apiErrorExample {json} Not-Found:
 *     HTTP/1.1 404 Not Found
 *     { "success": false, "error": "Equipment with ID 999 not found" }
 */
router.get('/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid equipment ID. Must be a positive integer.'
      });
    }

    const equipment = queryOne('SELECT * FROM equipment WHERE id = ?', [id]);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        error: `Equipment with ID ${id} not found`
      });
    }

    res.json({
      success: true,
      data: equipment
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @api {post} /api/equipment Create New Equipment
 * @apiName CreateEquipment
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Add a new equipment item to the gym inventory.
 *
 * @apiBody {String} name Equipment name (required)
 * @apiBody {String} category Equipment category (required)
 * @apiBody {String} brand Equipment brand (required)
 * @apiBody {String} [model] Equipment model
 * @apiBody {String} [description] Equipment description
 * @apiBody {String="New","Excellent","Good","Fair","Poor"} [condition="Good"] Equipment condition
 * @apiBody {Number} [quantity=1] Quantity in stock (must be >= 0)
 * @apiBody {Number} price Purchase price (required, must be >= 0)
 * @apiBody {String} [purchase_date] Date of purchase (YYYY-MM-DD format)
 * @apiBody {String} [location="Main Floor"] Location in the gym
 * @apiBody {String} [image_url] URL to equipment image
 *
 * @apiSuccess (201) {Boolean} success true
 * @apiSuccess (201) {String} message Success message
 * @apiSuccess (201) {Object} data Created equipment item with assigned ID
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 201 Created
 *     {
 *       "success": true,
 *       "message": "Equipment created successfully",
 *       "data": { "id": 26, "name": "Rowing Machine", ... }
 *     }
 *
 * @apiError {Boolean} success false
 * @apiError {String} error Error message
 * @apiError {String[]} [missing] List of missing required fields
 *
 * @apiErrorExample {json} Validation-Error:
 *     HTTP/1.1 400 Bad Request
 *     { "success": false, "error": "Missing required fields", "missing": ["name", "price"] }
 */
router.post('/', (req, res, next) => {
  try {
    const { name, category, brand, model, description, condition, quantity, price, purchase_date, location, image_url } = req.body;

    // Validate required fields
    const missing = [];
    if (!name || String(name).trim() === '') missing.push('name');
    if (!category || String(category).trim() === '') missing.push('category');
    if (!brand || String(brand).trim() === '') missing.push('brand');
    if (price === undefined || price === null || price === '') missing.push('price');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        missing
      });
    }

    // Validate price
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        error: 'Price must be a non-negative number'
      });
    }

    // Validate quantity if provided
    const parsedQuantity = quantity !== undefined ? parseInt(quantity) : 1;
    if (isNaN(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be a non-negative integer'
      });
    }

    // Validate condition if provided
    const validConditions = ['New', 'Excellent', 'Good', 'Fair', 'Poor'];
    const equipCondition = condition || 'Good';
    if (!validConditions.includes(equipCondition)) {
      return res.status(400).json({
        success: false,
        error: `Condition must be one of: ${validConditions.join(', ')}`
      });
    }

    // Validate purchase_date format if provided
    if (purchase_date && !/^\d{4}-\d{2}-\d{2}$/.test(purchase_date)) {
      return res.status(400).json({
        success: false,
        error: 'Purchase date must be in YYYY-MM-DD format'
      });
    }

    const result = runSql(
      `INSERT INTO equipment (name, category, brand, model, description, condition, quantity, price, purchase_date, location, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        String(category).trim(),
        String(brand).trim(),
        model ? String(model).trim() : null,
        description ? String(description).trim() : null,
        equipCondition,
        parsedQuantity,
        parsedPrice,
        purchase_date || null,
        location ? String(location).trim() : 'Main Floor',
        image_url ? String(image_url).trim() : null
      ]
    );

    const newEquipment = queryOne('SELECT * FROM equipment WHERE id = ?', [result.lastInsertRowid]);

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: newEquipment
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @api {put} /api/equipment/:id Update Equipment
 * @apiName UpdateEquipment
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Update an existing equipment item by its ID. Only provided fields will be updated.
 *
 * @apiParam {Number} id Equipment unique ID
 *
 * @apiBody {String} [name] Equipment name
 * @apiBody {String} [category] Equipment category
 * @apiBody {String} [brand] Equipment brand
 * @apiBody {String} [model] Equipment model
 * @apiBody {String} [description] Equipment description
 * @apiBody {String="New","Excellent","Good","Fair","Poor"} [condition] Equipment condition
 * @apiBody {Number} [quantity] Quantity (>= 0)
 * @apiBody {Number} [price] Price (>= 0)
 * @apiBody {String} [purchase_date] Date (YYYY-MM-DD)
 * @apiBody {String} [location] Location in gym
 * @apiBody {String} [image_url] Image URL
 *
 * @apiSuccess {Boolean} success true
 * @apiSuccess {String} message Success message
 * @apiSuccess {Object} data Updated equipment item
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     { "success": true, "message": "Equipment updated successfully", "data": { ... } }
 *
 * @apiError {Boolean} success false
 * @apiError {String} error Error message
 *
 * @apiErrorExample {json} Not-Found:
 *     HTTP/1.1 404 Not Found
 *     { "success": false, "error": "Equipment with ID 999 not found" }
 */
router.put('/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid equipment ID. Must be a positive integer.'
      });
    }

    // Check if equipment exists
    const existing = queryOne('SELECT * FROM equipment WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: `Equipment with ID ${id} not found`
      });
    }

    const { name, category, brand, model, description, condition, quantity, price, purchase_date, location, image_url } = req.body;

    // Build dynamic update
    const updates = [];
    const values = [];

    if (name !== undefined) {
      if (String(name).trim() === '') {
        return res.status(400).json({ success: false, error: 'Name cannot be empty' });
      }
      updates.push('name = ?');
      values.push(String(name).trim());
    }

    if (category !== undefined) {
      if (String(category).trim() === '') {
        return res.status(400).json({ success: false, error: 'Category cannot be empty' });
      }
      updates.push('category = ?');
      values.push(String(category).trim());
    }

    if (brand !== undefined) {
      if (String(brand).trim() === '') {
        return res.status(400).json({ success: false, error: 'Brand cannot be empty' });
      }
      updates.push('brand = ?');
      values.push(String(brand).trim());
    }

    if (model !== undefined) {
      updates.push('model = ?');
      values.push(model ? String(model).trim() : null);
    }

    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description ? String(description).trim() : null);
    }

    if (condition !== undefined) {
      const validConditions = ['New', 'Excellent', 'Good', 'Fair', 'Poor'];
      if (!validConditions.includes(condition)) {
        return res.status(400).json({
          success: false,
          error: `Condition must be one of: ${validConditions.join(', ')}`
        });
      }
      updates.push('condition = ?');
      values.push(condition);
    }

    if (quantity !== undefined) {
      const parsedQuantity = parseInt(quantity);
      if (isNaN(parsedQuantity) || parsedQuantity < 0) {
        return res.status(400).json({ success: false, error: 'Quantity must be a non-negative integer' });
      }
      updates.push('quantity = ?');
      values.push(parsedQuantity);
    }

    if (price !== undefined) {
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, error: 'Price must be a non-negative number' });
      }
      updates.push('price = ?');
      values.push(parsedPrice);
    }

    if (purchase_date !== undefined) {
      if (purchase_date && !/^\d{4}-\d{2}-\d{2}$/.test(purchase_date)) {
        return res.status(400).json({ success: false, error: 'Purchase date must be in YYYY-MM-DD format' });
      }
      updates.push('purchase_date = ?');
      values.push(purchase_date || null);
    }

    if (location !== undefined) {
      updates.push('location = ?');
      values.push(location ? String(location).trim() : 'Main Floor');
    }

    if (image_url !== undefined) {
      updates.push('image_url = ?');
      values.push(image_url ? String(image_url).trim() : null);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields provided for update'
      });
    }

    updates.push("updated_at = datetime('now')");
    values.push(id);

    const sql = `UPDATE equipment SET ${updates.join(', ')} WHERE id = ?`;
    runSql(sql, values);

    const updated = queryOne('SELECT * FROM equipment WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Equipment updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @api {delete} /api/equipment/:id Delete Equipment
 * @apiName DeleteEquipment
 * @apiGroup Equipment
 * @apiVersion 1.0.0
 * @apiDescription Delete an equipment item by its ID. This action is irreversible.
 *
 * @apiParam {Number} id Equipment unique ID
 *
 * @apiSuccess {Boolean} success true
 * @apiSuccess {String} message Success message
 * @apiSuccess {Object} data The deleted equipment item
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     { "success": true, "message": "Equipment deleted successfully", "data": { ... } }
 *
 * @apiError {Boolean} success false
 * @apiError {String} error Error message
 *
 * @apiErrorExample {json} Not-Found:
 *     HTTP/1.1 404 Not Found
 *     { "success": false, "error": "Equipment with ID 999 not found" }
 */
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid equipment ID. Must be a positive integer.'
      });
    }

    const equipment = queryOne('SELECT * FROM equipment WHERE id = ?', [id]);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        error: `Equipment with ID ${id} not found`
      });
    }

    runSql('DELETE FROM equipment WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Equipment deleted successfully',
      data: equipment
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const request = require('supertest');

let app;

beforeAll(async () => {
  const { createApp } = require('../src/app');
  app = await createApp();
});

afterAll(() => {
  const { closeDb } = require('../src/database');
  closeDb();
});

describe('GET /api/equipment', () => {
  test('should return all equipment', async () => {
    const res = await request(app).get('/api/equipment');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.count).toBeGreaterThan(0);
  });

  test('should filter by category', async () => {
    const res = await request(app).get('/api/equipment?category=Cardio');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    res.body.data.forEach(item => {
      expect(item.category).toBe('Cardio');
    });
  });

  test('should search by name', async () => {
    const res = await request(app).get('/api/equipment?search=Treadmill');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('should sort by price descending', async () => {
    const res = await request(app).get('/api/equipment?sort=price&order=desc');
    expect(res.statusCode).toBe(200);
    for (let i = 1; i < res.body.data.length; i++) {
      expect(res.body.data[i - 1].price).toBeGreaterThanOrEqual(res.body.data[i].price);
    }
  });
});

describe('GET /api/equipment/categories', () => {
  test('should return list of categories', async () => {
    const res = await request(app).get('/api/equipment/categories');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
});

describe('GET /api/equipment/:id', () => {
  test('should return a single equipment item', async () => {
    const res = await request(app).get('/api/equipment/1');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id', 1);
    expect(res.body.data).toHaveProperty('name');
    expect(res.body.data).toHaveProperty('category');
    expect(res.body.data).toHaveProperty('brand');
    expect(res.body.data).toHaveProperty('price');
  });

  test('should return 404 for non-existent equipment', async () => {
    const res = await request(app).get('/api/equipment/9999');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('not found');
  });

  test('should return 400 for invalid ID', async () => {
    const res = await request(app).get('/api/equipment/abc');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('should return 400 for negative ID', async () => {
    const res = await request(app).get('/api/equipment/-1');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/equipment', () => {
  test('should create new equipment with valid data', async () => {
    const newEquipment = {
      name: 'Test Rowing Machine',
      category: 'Cardio',
      brand: 'Concept2',
      model: 'Model D',
      description: 'A test rowing machine',
      condition: 'New',
      quantity: 2,
      price: 990.00,
      purchase_date: '2024-03-15',
      location: 'Cardio Zone'
    };

    const res = await request(app)
      .post('/api/equipment')
      .send(newEquipment);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Equipment created successfully');
    expect(res.body.data.name).toBe('Test Rowing Machine');
    expect(res.body.data.price).toBe(990.00);
    expect(res.body.data).toHaveProperty('id');
  });

  test('should return 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({ name: 'Incomplete Item' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Missing required fields');
    expect(res.body.missing).toContain('category');
    expect(res.body.missing).toContain('brand');
    expect(res.body.missing).toContain('price');
  });

  test('should return 400 for negative price', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: 'Bad Price Item',
        category: 'Test',
        brand: 'TestBrand',
        price: -100
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('Price');
  });

  test('should return 400 for invalid condition', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: 'Invalid Condition',
        category: 'Test',
        brand: 'TestBrand',
        price: 100,
        condition: 'Broken'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('Condition must be one of');
  });

  test('should return 400 for invalid date format', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: 'Bad Date',
        category: 'Test',
        brand: 'TestBrand',
        price: 100,
        purchase_date: '15/03/2024'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('YYYY-MM-DD');
  });

  test('should return 400 when name is empty string', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: '   ',
        category: 'Test',
        brand: 'TestBrand',
        price: 100
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('PUT /api/equipment/:id', () => {
  let testId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: 'Update Test Item',
        category: 'Cardio',
        brand: 'TestBrand',
        price: 500.00
      });
    testId = res.body.data.id;
  });

  test('should update equipment name', async () => {
    const res = await request(app)
      .put(`/api/equipment/${testId}`)
      .send({ name: 'Updated Name' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Updated Name');
  });

  test('should update multiple fields', async () => {
    const res = await request(app)
      .put(`/api/equipment/${testId}`)
      .send({
        price: 750.00,
        condition: 'Excellent',
        location: 'Premium Zone'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.price).toBe(750.00);
    expect(res.body.data.condition).toBe('Excellent');
    expect(res.body.data.location).toBe('Premium Zone');
  });

  test('should return 404 for non-existent equipment', async () => {
    const res = await request(app)
      .put('/api/equipment/9999')
      .send({ name: 'Ghost Item' });

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('should return 400 when no fields provided', async () => {
    const res = await request(app)
      .put(`/api/equipment/${testId}`)
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('No valid fields');
  });

  test('should return 400 for empty name', async () => {
    const res = await request(app)
      .put(`/api/equipment/${testId}`)
      .send({ name: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('Name cannot be empty');
  });
});

describe('DELETE /api/equipment/:id', () => {
  let deleteId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/equipment')
      .send({
        name: 'Delete Test Item',
        category: 'Test',
        brand: 'TestBrand',
        price: 100
      });
    deleteId = res.body.data.id;
  });

  test('should delete equipment', async () => {
    const res = await request(app).delete(`/api/equipment/${deleteId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Equipment deleted successfully');
    expect(res.body.data.id).toBe(deleteId);
  });

  test('should return 404 when deleting already deleted equipment', async () => {
    const res = await request(app).delete(`/api/equipment/${deleteId}`);
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('should return 400 for invalid ID', async () => {
    const res = await request(app).delete('/api/equipment/abc');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Error Handling', () => {
  test('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('root endpoint should return API info', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Gym Equipment Management API');
    expect(res.body.version).toBe('1.0.0');
  });
});

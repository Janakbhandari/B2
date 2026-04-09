/**
 * Seed script to populate the gym equipment database with realistic data.
 * Run with: npm run seed
 */
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = path.join(dataDir, 'gym.db');

async function seed() {
  // Delete existing database to start fresh
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('Existing database removed.');
  }

  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');

  // Create table
  db.run(`
    CREATE TABLE IF NOT EXISTS equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT,
      description TEXT,
      condition TEXT NOT NULL DEFAULT 'Good' CHECK(condition IN ('New', 'Excellent', 'Good', 'Fair', 'Poor')),
      quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity >= 0),
      price REAL NOT NULL CHECK(price >= 0),
      purchase_date TEXT,
      location TEXT NOT NULL DEFAULT 'Main Floor',
      image_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // 25 realistic gym equipment items
  const equipmentData = [
    {
      name: 'Commercial Treadmill',
      category: 'Cardio',
      brand: 'Life Fitness',
      model: 'T5 Track Connect',
      description: 'Commercial grade treadmill with FlexDeck cushioning system, 4.0 HP motor, 15% incline, and 12mph top speed. Features integrated touchscreen console.',
      condition: 'Excellent',
      quantity: 6,
      price: 3499.99,
      purchase_date: '2024-01-15',
      location: 'Cardio Zone',
      image_url: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=400&h=300&fit=crop'
    },
    {
      name: 'Adjustable Dumbbell Set',
      category: 'Free Weights',
      brand: 'Bowflex',
      model: 'SelectTech 552',
      description: 'Adjustable dumbbells ranging from 5 to 52.5 lbs each. Quick dial adjustment system replaces 15 sets of weights.',
      condition: 'Good',
      quantity: 10,
      price: 429.00,
      purchase_date: '2023-11-20',
      location: 'Free Weights Area',
      image_url: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&h=300&fit=crop'
    },
    {
      name: 'Power Rack with Lat Pulldown',
      category: 'Strength',
      brand: 'Rogue Fitness',
      model: 'RML-490C',
      description: 'Full power rack with integrated lat pulldown and low row. 3x3 inch 11-gauge steel construction with J-cups and safety spotter arms.',
      condition: 'New',
      quantity: 3,
      price: 2695.00,
      purchase_date: '2024-03-01',
      location: 'Strength Zone',
      image_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop'
    },
    {
      name: 'Indoor Cycling Bike',
      category: 'Cardio',
      brand: 'Peloton',
      model: 'Bike+',
      description: 'Premium indoor cycling bike with 23.8 inch rotating HD touchscreen, auto-follow digital resistance, and Apple GymKit integration.',
      condition: 'Excellent',
      quantity: 8,
      price: 2495.00,
      purchase_date: '2024-02-10',
      location: 'Spin Studio',
      image_url: 'https://images.unsplash.com/photo-1591291621164-2c6367723315?w=400&h=300&fit=crop'
    },
    {
      name: 'Olympic Barbell',
      category: 'Free Weights',
      brand: 'Eleiko',
      model: 'IWF Competition Bar',
      description: 'Competition standard 20kg Olympic barbell. 2200mm length, 28mm shaft diameter. Hard chrome finish with precision needle bearings.',
      condition: 'Good',
      quantity: 8,
      price: 1150.00,
      purchase_date: '2023-09-05',
      location: 'Olympic Lifting Platform',
      image_url: 'https://images.unsplash.com/photo-1521805103424-d8f8430e8933?w=400&h=300&fit=crop'
    },
    {
      name: 'Cable Crossover Machine',
      category: 'Strength',
      brand: 'Hammer Strength',
      model: 'HD Elite Adjustable Crossover',
      description: 'Dual adjustable pulley system with 20 height positions each side. Weight stacks of 200 lbs per side with various handle attachments.',
      condition: 'Excellent',
      quantity: 2,
      price: 5899.00,
      purchase_date: '2024-01-20',
      location: 'Strength Zone',
      image_url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop'
    },
    {
      name: 'Rowing Machine',
      category: 'Cardio',
      brand: 'Concept2',
      model: 'Model D with PM5',
      description: 'Air resistance rowing machine with PM5 performance monitor. Adjustable damper with 10 settings. Nickel-plated chain, ergonomic handle.',
      condition: 'Good',
      quantity: 4,
      price: 990.00,
      purchase_date: '2023-08-15',
      location: 'Cardio Zone',
      image_url: 'https://images.unsplash.com/photo-1519505907962-0a6cb0167c73?w=400&h=300&fit=crop'
    },
    {
      name: 'Leg Press Machine',
      category: 'Strength',
      brand: 'Cybex',
      model: 'Eagle NX Leg Press',
      description: '45-degree leg press with 1000 lb weight capacity. Dual linear bearings for smooth motion with adjustable back pad.',
      condition: 'Good',
      quantity: 2,
      price: 4299.00,
      purchase_date: '2023-06-12',
      location: 'Leg Area',
      image_url: 'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?w=400&h=300&fit=crop'
    },
    {
      name: 'Kettlebell Set',
      category: 'Free Weights',
      brand: 'Rogue Fitness',
      model: 'Competition Kettlebells',
      description: 'Cast iron competition kettlebell set: 8kg, 12kg, 16kg, 20kg, 24kg, and 32kg. Color-coded handles per international standards.',
      condition: 'Excellent',
      quantity: 5,
      price: 899.00,
      purchase_date: '2024-02-28',
      location: 'Functional Training Area',
      image_url: 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=400&h=300&fit=crop'
    },
    {
      name: 'Smith Machine',
      category: 'Strength',
      brand: 'Precor',
      model: 'Discovery Series',
      description: 'Counter-balanced smith machine with angled bar path. 7-degree reverse pitch for natural movement with safety stops.',
      condition: 'Fair',
      quantity: 2,
      price: 3799.00,
      purchase_date: '2022-12-01',
      location: 'Strength Zone',
      image_url: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=400&h=300&fit=crop'
    },
    {
      name: 'Elliptical Cross Trainer',
      category: 'Cardio',
      brand: 'NordicTrack',
      model: 'Commercial 14.9',
      description: '14-inch interactive HD touchscreen. 32 digital resistance levels, 20-degree power incline, 375 lb weight capacity.',
      condition: 'New',
      quantity: 4,
      price: 1799.00,
      purchase_date: '2024-03-10',
      location: 'Cardio Zone',
      image_url: 'https://images.unsplash.com/photo-1590239926044-4131f0baee78?w=400&h=300&fit=crop'
    },
    {
      name: 'Flat Bench Press',
      category: 'Strength',
      brand: 'Hammer Strength',
      model: 'HD Elite Olympic Flat Bench',
      description: 'Commercial flat bench with 11-gauge steel frame. 3 inch high-density foam padding with bolster-style upholstery.',
      condition: 'Excellent',
      quantity: 4,
      price: 1299.00,
      purchase_date: '2024-01-05',
      location: 'Strength Zone',
      image_url: 'https://images.unsplash.com/photo-1652363723082-f3d16f5ce4d2?w=400&h=300&fit=crop'
    },
    {
      name: 'Resistance Bands Set',
      category: 'Accessories',
      brand: 'TheraBand',
      model: 'Professional Series',
      description: 'Complete set of professional resistance bands in 5 levels. Includes door anchor, ankle straps, and carrying bag.',
      condition: 'New',
      quantity: 15,
      price: 49.99,
      purchase_date: '2024-03-15',
      location: 'Stretching Area',
      image_url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400&h=300&fit=crop'
    },
    {
      name: 'Pull-Up and Dip Station',
      category: 'Bodyweight',
      brand: 'Body Solid',
      model: 'GVKR82',
      description: 'Heavy-duty power tower for pull-ups, chin-ups, dips, vertical knee raises, and push-ups. DuraFirm padding with multi-grip handles.',
      condition: 'Good',
      quantity: 3,
      price: 449.00,
      purchase_date: '2023-10-20',
      location: 'Functional Training Area',
      image_url: 'https://images.unsplash.com/photo-1598971639058-a606e3aab07f?w=400&h=300&fit=crop'
    },
    {
      name: 'Yoga Mat Premium',
      category: 'Accessories',
      brand: 'Manduka',
      model: 'PRO 6mm',
      description: 'High-density 6mm yoga mat with closed-cell surface to prevent sweat absorption. Lifetime guarantee, OEKO-TEX certified.',
      condition: 'New',
      quantity: 25,
      price: 120.00,
      purchase_date: '2024-03-01',
      location: 'Yoga Studio',
      image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=300&fit=crop'
    },
    {
      name: 'Battle Ropes',
      category: 'Functional',
      brand: 'Rogue Fitness',
      model: '50ft x 1.5in',
      description: '50-foot poly dacron battle rope, 1.5 inch diameter. Heat-shrink grip ends for high-intensity interval training.',
      condition: 'Good',
      quantity: 4,
      price: 159.95,
      purchase_date: '2023-07-18',
      location: 'Functional Training Area',
      image_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&h=300&fit=crop'
    },
    {
      name: 'Stairmaster',
      category: 'Cardio',
      brand: 'StairMaster',
      model: '8Gx Gauntlet',
      description: 'Commercial revolving staircase with 10-inch touchscreen. 20 resistance levels, 500 lb weight capacity, ergonomic handrails.',
      condition: 'Excellent',
      quantity: 3,
      price: 6499.00,
      purchase_date: '2024-02-20',
      location: 'Cardio Zone',
      image_url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400&h=300&fit=crop'
    },
    {
      name: 'Decline Bench',
      category: 'Strength',
      brand: 'Life Fitness',
      model: 'Signature Series Olympic Decline',
      description: 'Olympic decline bench with 15-degree angle. Heavy-gauge steel frame with DuraFirm padding and integrated bar catches.',
      condition: 'Good',
      quantity: 2,
      price: 1599.00,
      purchase_date: '2023-05-10',
      location: 'Strength Zone',
      image_url: 'https://images.unsplash.com/photo-1620188467120-5042ed1eb5da?w=400&h=300&fit=crop'
    },
    {
      name: 'Medicine Ball Set',
      category: 'Functional',
      brand: 'Dynamax',
      model: 'Standard Set 6-20lb',
      description: 'Set of 6 medicine balls (6 to 20 lbs). Gel-filled construction with Kevlar-stitched shell for throwing and core work.',
      condition: 'Excellent',
      quantity: 3,
      price: 549.00,
      purchase_date: '2024-01-25',
      location: 'Functional Training Area',
      image_url: 'https://images.unsplash.com/photo-1517344884509-a0c97ec11bcc?w=400&h=300&fit=crop'
    },
    {
      name: 'Foam Roller Set',
      category: 'Recovery',
      brand: 'TriggerPoint',
      model: 'GRID Collection',
      description: 'Premium foam roller collection including GRID, GRID 2.0, and MB1 massage ball for myofascial release.',
      condition: 'New',
      quantity: 12,
      price: 89.99,
      purchase_date: '2024-03-05',
      location: 'Stretching Area',
      image_url: 'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=400&h=300&fit=crop'
    },
    {
      name: 'Hack Squat Machine',
      category: 'Strength',
      brand: 'Cybex',
      model: 'Eagle NX Hack Squat',
      description: 'Plate-loaded hack squat with angled sled design. Linear bearings, adjustable shoulder pads, anti-slip foot platform.',
      condition: 'Good',
      quantity: 1,
      price: 3899.00,
      purchase_date: '2023-04-22',
      location: 'Leg Area',
      image_url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=300&fit=crop'
    },
    {
      name: 'TRX Suspension Trainer',
      category: 'Functional',
      brand: 'TRX',
      model: 'PRO4 System',
      description: 'Professional suspension training system with locking carabiner, equalizer loop, and rubber handles. Supports up to 350 lbs.',
      condition: 'Excellent',
      quantity: 8,
      price: 249.95,
      purchase_date: '2024-02-15',
      location: 'Functional Training Area',
      image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=300&fit=crop'
    },
    {
      name: 'Bumper Plate Set',
      category: 'Free Weights',
      brand: 'Rogue Fitness',
      model: 'Color Echo V2',
      description: 'Complete Olympic bumper plate set (10, 15, 25, 35, 45 lb pairs). Virgin rubber construction, stainless steel inserts.',
      condition: 'New',
      quantity: 6,
      price: 774.00,
      purchase_date: '2024-03-08',
      location: 'Olympic Lifting Platform',
      image_url: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=400&h=300&fit=crop'
    },
    {
      name: 'Assault Air Bike',
      category: 'Cardio',
      brand: 'Assault Fitness',
      model: 'AirBike Classic',
      description: 'Fan-powered air resistance bike for unlimited intensity. Steel frame, 25 inch fan blade, LCD console tracking calories and distance.',
      condition: 'Good',
      quantity: 4,
      price: 699.00,
      purchase_date: '2023-10-01',
      location: 'HIIT Zone',
      image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop'
    },
    {
      name: 'Adjustable Cable Machine',
      category: 'Strength',
      brand: 'Technogym',
      model: 'Kinesis One',
      description: 'Space-efficient cable machine with full-range 360-degree movement. Patented FullGravity technology, premium Italian design.',
      condition: 'Excellent',
      quantity: 2,
      price: 7500.00,
      purchase_date: '2024-01-30',
      location: 'Premium Zone',
      image_url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=400&h=300&fit=crop'
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO equipment (name, category, brand, model, description, condition, quantity, price, purchase_date, location, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of equipmentData) {
    stmt.run([
      item.name, item.category, item.brand, item.model,
      item.description, item.condition, item.quantity, item.price,
      item.purchase_date, item.location, item.image_url
    ]);
  }
  stmt.free();

  // Save to disk
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);

  // Show summary
  const countResult = db.exec('SELECT COUNT(*) as total FROM equipment');
  const total = countResult[0].values[0][0];

  console.log(`\n  Database seeded successfully!`);
  console.log(`  ${total} equipment items added.`);
  console.log(`  Database saved to: ${DB_PATH}\n`);

  const catResult = db.exec('SELECT category, COUNT(*) as count FROM equipment GROUP BY category ORDER BY count DESC');
  console.log('  Equipment by category:');
  catResult[0].values.forEach(row => {
    console.log(`    ${row[0]}: ${row[1]} items`);
  });
  console.log('');

  db.close();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});

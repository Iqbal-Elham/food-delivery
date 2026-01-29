/**
 * Local Database Service using Expo SQLite
 * Handles all database operations for restaurants, menu items, and orders
 */

import * as SQLite from 'expo-sqlite';
import { Restaurant, MenuItem, Order, OrderStatus } from '../types';

const DB_NAME = 'fooddelivery.db';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize the database and create tables
 * Also seeds initial data if tables are empty
 */
export async function initDb(): Promise<void> {
  db = await SQLite.openDatabaseAsync(DB_NAME);
  
  // Create tables
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      image TEXT NOT NULL,
      cuisine TEXT NOT NULL,
      rating REAL,
      deliveryTime TEXT,
      description TEXT
    );
    
    CREATE TABLE IF NOT EXISTS menuItems (
      id TEXT PRIMARY KEY NOT NULL,
      restaurantId TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      image TEXT,
      description TEXT,
      FOREIGN KEY (restaurantId) REFERENCES restaurants(id)
    );
    
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      restaurantId TEXT NOT NULL,
      restaurantName TEXT,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      customerName TEXT,
      customerAddress TEXT,
      customerPhone TEXT,
      FOREIGN KEY (restaurantId) REFERENCES restaurants(id)
    );
  `);
  
  // Check if we need to seed data
  const restaurantCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM restaurants'
  );
  
  if (restaurantCount && restaurantCount.count === 0) {
    await seedData();
  }
}

/**
 * Seed initial restaurant and menu data
 */
async function seedData(): Promise<void> {
  if (!db) return;
  
  // Seed restaurants with beautiful, unique restaurant images
  const restaurants: Restaurant[] = [
    {
      id: 'r1',
      name: 'The Golden Spoon',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
      cuisine: 'Italian',
      rating: 4.8,
      deliveryTime: '25-35 min',
      description: 'Authentic Italian cuisine with a modern twist',
    },
    {
      id: 'r2',
      name: 'Sakura Garden',
      image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
      cuisine: 'Japanese',
      rating: 4.9,
      deliveryTime: '30-40 min',
      description: 'Traditional Japanese flavors in every bite',
    },
    {
      id: 'r3',
      name: 'Spice Route',
      image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
      cuisine: 'Indian',
      rating: 4.7,
      deliveryTime: '35-45 min',
      description: 'A journey through India\'s rich culinary heritage',
    },
    {
      id: 'r4',
      name: 'Le Petit Bistro',
      image: 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800',
      cuisine: 'French',
      rating: 4.6,
      deliveryTime: '40-50 min',
      description: 'Classic French dishes with elegant presentation',
    },
    {
      id: 'r5',
      name: 'Taco Fiesta',
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
      cuisine: 'Mexican',
      rating: 4.5,
      deliveryTime: '20-30 min',
      description: 'Vibrant Mexican street food favorites',
    },
    {
      id: 'r6',
      name: 'Dragon Wok',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      cuisine: 'Chinese',
      rating: 4.4,
      deliveryTime: '25-35 min',
      description: 'Wok-fired dishes bursting with umami',
    },
  ];
  
  for (const restaurant of restaurants) {
    await db.runAsync(
      `INSERT INTO restaurants (id, name, image, cuisine, rating, deliveryTime, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [restaurant.id, restaurant.name, restaurant.image, restaurant.cuisine, 
       restaurant.rating || null, restaurant.deliveryTime || null, restaurant.description || null]
    );
  }
  
  // Seed menu items
  const menuItems: MenuItem[] = [
    // The Golden Spoon (Italian)
    { id: 'm1', restaurantId: 'r1', name: 'Margherita Pizza', price: 14.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400', description: 'Fresh tomatoes, mozzarella, basil' },
    { id: 'm2', restaurantId: 'r1', name: 'Spaghetti Carbonara', price: 16.99, category: 'Pasta', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400', description: 'Creamy egg sauce with pancetta' },
    { id: 'm3', restaurantId: 'r1', name: 'Bruschetta', price: 8.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400', description: 'Grilled bread with tomato topping' },
    { id: 'm4', restaurantId: 'r1', name: 'Tiramisu', price: 7.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', description: 'Classic coffee-flavored Italian dessert' },
    { id: 'm5', restaurantId: 'r1', name: 'Risotto Mushroom', price: 18.99, category: 'Pasta', image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400', description: 'Creamy arborio rice with wild mushrooms' },
    { id: 'm6', restaurantId: 'r1', name: 'Caprese Salad', price: 10.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=400', description: 'Fresh mozzarella, tomatoes, basil' },
    
    // Sakura Garden (Japanese)
    { id: 'm7', restaurantId: 'r2', name: 'Salmon Sashimi', price: 19.99, category: 'Sashimi', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400', description: 'Fresh Atlantic salmon slices' },
    { id: 'm8', restaurantId: 'r2', name: 'Dragon Roll', price: 16.99, category: 'Sushi Rolls', image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400', description: 'Eel, cucumber, avocado topping' },
    { id: 'm9', restaurantId: 'r2', name: 'Chicken Teriyaki', price: 14.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1609183480237-ccf8f73f3587?w=400', description: 'Grilled chicken with teriyaki glaze' },
    { id: 'm10', restaurantId: 'r2', name: 'Miso Soup', price: 4.99, category: 'Soups', image: 'https://images.unsplash.com/photo-1607301405390-d831c242f59b?w=400', description: 'Traditional Japanese soup with tofu' },
    { id: 'm11', restaurantId: 'r2', name: 'Tempura Combo', price: 18.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1581167243062-5e1e1f1b1b1b?w=400', description: 'Assorted vegetables and shrimp tempura' },
    { id: 'm12', restaurantId: 'r2', name: 'Matcha Ice Cream', price: 6.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', description: 'Green tea flavored ice cream' },
    
    // Spice Route (Indian)
    { id: 'm13', restaurantId: 'r3', name: 'Butter Chicken', price: 15.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', description: 'Creamy tomato-based chicken curry' },
    { id: 'm14', restaurantId: 'r3', name: 'Garlic Naan', price: 3.99, category: 'Bread', image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400', description: 'Soft flatbread with garlic butter' },
    { id: 'm15', restaurantId: 'r3', name: 'Samosa', price: 5.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', description: 'Crispy pastry with spiced potatoes' },
    { id: 'm16', restaurantId: 'r3', name: 'Biryani', price: 17.99, category: 'Rice Dishes', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', description: 'Fragrant basmati rice with spices' },
    { id: 'm17', restaurantId: 'r3', name: 'Palak Paneer', price: 13.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', description: 'Spinach curry with cottage cheese' },
    { id: 'm18', restaurantId: 'r3', name: 'Gulab Jamun', price: 5.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1666190094762-2bf7e1f2c9e0?w=400', description: 'Sweet milk dumplings in syrup' },
    
    // Le Petit Bistro (French)
    { id: 'm19', restaurantId: 'r4', name: 'Coq au Vin', price: 24.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400', description: 'Braised chicken in red wine' },
    { id: 'm20', restaurantId: 'r4', name: 'French Onion Soup', price: 9.99, category: 'Soups', image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400', description: 'Caramelized onions with gruyère crust' },
    { id: 'm21', restaurantId: 'r4', name: 'Crème Brûlée', price: 8.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=400', description: 'Vanilla custard with caramelized sugar' },
    { id: 'm22', restaurantId: 'r4', name: 'Beef Bourguignon', price: 26.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=400', description: 'Slow-braised beef in burgundy wine' },
    { id: 'm23', restaurantId: 'r4', name: 'Escargots', price: 14.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=400', description: 'Snails in garlic herb butter' },
    { id: 'm24', restaurantId: 'r4', name: 'Croissant', price: 4.99, category: 'Bread', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400', description: 'Buttery, flaky French pastry' },
    
    // Taco Fiesta (Mexican)
    { id: 'm25', restaurantId: 'r5', name: 'Tacos Al Pastor', price: 12.99, category: 'Tacos', image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400', description: 'Marinated pork with pineapple' },
    { id: 'm26', restaurantId: 'r5', name: 'Burrito Supreme', price: 13.99, category: 'Burritos', image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400', description: 'Loaded with rice, beans, meat, cheese' },
    { id: 'm27', restaurantId: 'r5', name: 'Guacamole', price: 7.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1600335895229-6e75511892c8?w=400', description: 'Fresh avocado dip with chips' },
    { id: 'm28', restaurantId: 'r5', name: 'Quesadilla', price: 10.99, category: 'Quesadillas', image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=400', description: 'Grilled tortilla with melted cheese' },
    { id: 'm29', restaurantId: 'r5', name: 'Churros', price: 6.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1624371414361-e670edf4755f?w=400', description: 'Fried dough with chocolate sauce' },
    { id: 'm30', restaurantId: 'r5', name: 'Nachos Grande', price: 11.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400', description: 'Loaded tortilla chips with toppings' },
    
    // Dragon Wok (Chinese)
    { id: 'm31', restaurantId: 'r6', name: 'Kung Pao Chicken', price: 14.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400', description: 'Spicy stir-fried chicken with peanuts' },
    { id: 'm32', restaurantId: 'r6', name: 'Fried Rice', price: 11.99, category: 'Rice Dishes', image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', description: 'Wok-tossed rice with vegetables' },
    { id: 'm33', restaurantId: 'r6', name: 'Spring Rolls', price: 6.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1548507200-da5e6b0e9b11?w=400', description: 'Crispy rolls with vegetable filling' },
    { id: 'm34', restaurantId: 'r6', name: 'Sweet & Sour Pork', price: 15.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400', description: 'Crispy pork in tangy sauce' },
    { id: 'm35', restaurantId: 'r6', name: 'Wonton Soup', price: 7.99, category: 'Soups', image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400', description: 'Pork dumplings in clear broth' },
    { id: 'm36', restaurantId: 'r6', name: 'Mango Pudding', price: 5.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', description: 'Silky mango-flavored dessert' },
  ];
  
  for (const item of menuItems) {
    await db.runAsync(
      `INSERT INTO menuItems (id, restaurantId, name, price, category, image, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [item.id, item.restaurantId, item.name, item.price, item.category, 
       item.image || null, item.description || null]
    );
  }
}

/**
 * Get all restaurants
 */
export async function getRestaurants(): Promise<Restaurant[]> {
  if (!db) await initDb();
  const results = await db!.getAllAsync<Restaurant>('SELECT * FROM restaurants');
  return results;
}

/**
 * Get a single restaurant by ID
 */
export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  if (!db) await initDb();
  const result = await db!.getFirstAsync<Restaurant>(
    'SELECT * FROM restaurants WHERE id = ?',
    [id]
  );
  return result || null;
}

/**
 * Get menu items for a specific restaurant
 */
export async function getMenuByRestaurant(restaurantId: string): Promise<MenuItem[]> {
  if (!db) await initDb();
  const results = await db!.getAllAsync<MenuItem>(
    'SELECT * FROM menuItems WHERE restaurantId = ?',
    [restaurantId]
  );
  return results;
}

/**
 * Save a new order to the database
 */
export async function saveOrder(order: Order): Promise<void> {
  if (!db) await initDb();
  await db!.runAsync(
    `INSERT INTO orders (id, restaurantId, restaurantName, items, total, status, paymentMethod, createdAt, customerName, customerAddress, customerPhone)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.restaurantId,
      order.restaurantName || null,
      JSON.stringify(order.items),
      order.total,
      order.status,
      order.paymentMethod,
      order.createdAt,
      order.customerName || null,
      order.customerAddress || null,
      order.customerPhone || null,
    ]
  );
}

/**
 * Get all orders
 */
export async function getOrders(): Promise<Order[]> {
  if (!db) await initDb();
  const results = await db!.getAllAsync<{
    id: string;
    restaurantId: string;
    restaurantName: string | null;
    items: string;
    total: number;
    status: OrderStatus;
    paymentMethod: 'CASH';
    createdAt: string;
    customerName: string | null;
    customerAddress: string | null;
    customerPhone: string | null;
  }>('SELECT * FROM orders ORDER BY createdAt DESC');
  
  return results.map((row) => ({
    ...row,
    items: JSON.parse(row.items),
  }));
}

/**
 * Get a single order by ID
 */
export async function getOrderById(id: string): Promise<Order | null> {
  if (!db) await initDb();
  const result = await db!.getFirstAsync<{
    id: string;
    restaurantId: string;
    restaurantName: string | null;
    items: string;
    total: number;
    status: OrderStatus;
    paymentMethod: 'CASH';
    createdAt: string;
    customerName: string | null;
    customerAddress: string | null;
    customerPhone: string | null;
  }>('SELECT * FROM orders WHERE id = ?', [id]);
  
  if (!result) return null;
  
  return {
    ...result,
    items: JSON.parse(result.items),
  };
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (!db) await initDb();
  await db!.runAsync(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, orderId]
  );
}


const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const slugify = require('../utils/slugify');

const seedDatabase = async () => {
  try {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      throw new Error('Database seeding is disabled in production environments');
    }

    if (!process.argv.includes('--allow-destructive')) {
      throw new Error(
        'Seeding deletes existing data. Re-run with --allow-destructive to confirm.'
      );
    }

    if (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_CUSTOMER_PASSWORD) {
      throw new Error(
        'Set SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD in server/.env before seeding'
      );
    }

    const mongoUri =
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mern_ecommerce';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Review.deleteMany(),
      Cart.deleteMany(),
    ]);

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@novacart.com',
      password: process.env.SEED_ADMIN_PASSWORD,
      role: 'admin',
      phone: '+91 9876543210',
    });

    const customerUser = await User.create({
      name: 'Aarav Patel',
      email: 'customer@novacart.com',
      password: process.env.SEED_CUSTOMER_PASSWORD,
      role: 'user',
      phone: '+91 9825012345',
      addresses: [
        {
          label: 'Home',
          fullName: 'Aarav Patel',
          phone: '+91 9825012345',
          street: '42 Vallabh Vidyanagar Road',
          city: 'Anand',
          state: 'Gujarat',
          postalCode: '388120',
          country: 'India',
          isDefault: true,
        },
      ],
    });

    const categoriesData = [
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Audio gear, wearables, laptops, and smart accessories.',
        image:
          'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
        subcategories: [
          { name: 'Headphones', slug: 'headphones' },
          { name: 'Smartwatches', slug: 'smartwatches' },
          { name: 'Laptops & Accessories', slug: 'laptops-accessories' },
        ],
      },
      {
        name: 'Fashion',
        slug: 'fashion',
        description: 'Everyday essentials, sneakers, jackets, and bags.',
        image:
          'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
        subcategories: [
          { name: 'Footwear', slug: 'footwear' },
          { name: 'Outerwear', slug: 'outerwear' },
          { name: 'Bags & Backpacks', slug: 'bags-backpacks' },
        ],
      },
      {
        name: 'Home & Living',
        slug: 'home-living',
        description: 'Minimalist lighting, desk setups, and home accents.',
        image:
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
        subcategories: [
          { name: 'Lighting', slug: 'lighting' },
          { name: 'Workspace', slug: 'workspace' },
          { name: 'Kitchen', slug: 'kitchen' },
        ],
      },
      {
        name: 'Fitness & Sports',
        slug: 'fitness-sports',
        description: 'Training gear, yoga mats, and hydration essentials.',
        image:
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
        subcategories: [
          { name: 'Yoga & Mobility', slug: 'yoga-mobility' },
          { name: 'Gym Accessories', slug: 'gym-accessories' },
        ],
      },
    ];

    const categories = await Category.insertMany(categoriesData);
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.slug] = c._id;
    });

    const productsData = [
      {
        name: 'Studio Pro Wireless ANC Headphones',
        description:
          'Over-ear active noise cancelling headphones with 40-hour battery life, memory foam ear cushions, and USB-C fast charging.',
        price: 6999,
        compareAtPrice: 9999,
        category: catMap['electronics'],
        subcategory: 'Headphones',
        brand: 'SoundCore',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
          },
          {
            url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 28,
        soldCount: 64,
        isFeatured: true,
        tags: ['audio', 'wireless', 'anc', 'headphones'],
        specifications: {
          Battery: '40 Hours',
          Bluetooth: '5.3',
          Weight: '254g',
        },
      },
      {
        name: 'Chronos AMOLED Smart Watch',
        description:
          '1.43-inch AMOLED display, continuous SpO2 & heart rate tracking, 100+ workout modes, and 5ATM water resistance.',
        price: 4499,
        compareAtPrice: 5999,
        category: catMap['electronics'],
        subcategory: 'Smartwatches',
        brand: 'Chronos',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 19,
        soldCount: 52,
        isFeatured: true,
        tags: ['watch', 'fitness', 'amoled'],
        specifications: {
          Display: '1.43" AMOLED',
          WaterResistance: '5ATM',
          Battery: '10 Days',
        },
      },
      {
        name: 'Mechanical Keychron-Style 75% Keyboard',
        description:
          'Hot-swappable tactile mechanical keyboard with aluminum frame, PBT keycaps, and multi-device Bluetooth 5.1.',
        price: 5499,
        compareAtPrice: 6999,
        category: catMap['electronics'],
        subcategory: 'Laptops & Accessories',
        brand: 'KeyCraft',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 7,
        soldCount: 41,
        isFeatured: true,
        tags: ['keyboard', 'mechanical', 'workspace'],
        specifications: {
          Layout: '75% Compact',
          Switches: 'Hot-swappable Brown',
          Connectivity: 'USB-C / Bluetooth',
        },
      },
      {
        name: 'UrbanStride Knit Running Sneakers',
        description:
          'Breathable engineered mesh upper with dual-density EVA midsole for all-day urban comfort and light runs.',
        price: 2999,
        compareAtPrice: 4299,
        category: catMap['fashion'],
        subcategory: 'Footwear',
        brand: 'StrideLab',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 35,
        soldCount: 89,
        isFeatured: true,
        tags: ['shoes', 'sneakers', 'running'],
        specifications: {
          Upper: 'Breathable Knit',
          Sole: 'Dual-Density EVA',
        },
      },
      {
        name: 'Minimalist Weatherproof Commuter Backpack',
        description:
          '22L water-resistant ballistic nylon backpack with padded 16-inch laptop compartment and luggage pass-through.',
        price: 2499,
        compareAtPrice: 3499,
        category: catMap['fashion'],
        subcategory: 'Bags & Backpacks',
        brand: 'NomadGear',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 22,
        soldCount: 37,
        isFeatured: false,
        tags: ['backpack', 'laptop', 'travel'],
        specifications: {
          Capacity: '22 Liters',
          LaptopFit: 'Up to 16 inches',
        },
      },
      {
        name: 'Nordic Matte Desk Lamp',
        description:
          'Stepless dimming aluminum LED desk lamp with warm-to-cool color temperature control and weighted base.',
        price: 1899,
        compareAtPrice: 2499,
        category: catMap['home-living'],
        subcategory: 'Lighting',
        brand: 'LumaHome',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 6,
        soldCount: 25,
        isFeatured: true,
        tags: ['lamp', 'lighting', 'desk'],
        specifications: {
          ColorTemp: '2700K - 6500K',
          Power: '12W LED',
        },
      },
      {
        name: 'Artisan Pour-Over Coffee Kettle',
        description:
          '1.0L precision gooseneck stainless steel kettle with built-in thermometer for balanced pour-over brewing.',
        price: 1699,
        compareAtPrice: 2199,
        category: catMap['home-living'],
        subcategory: 'Kitchen',
        brand: 'BrewCraft',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 15,
        soldCount: 19,
        isFeatured: false,
        tags: ['coffee', 'kettle', 'kitchen'],
      },
      {
        name: 'EcoGrip 6mm Alignment Yoga Mat',
        description:
          'Non-slip TPE yoga mat with laser-etched alignment lines and carry strap for studio or home practice.',
        price: 1299,
        compareAtPrice: 1799,
        category: catMap['fitness-sports'],
        subcategory: 'Yoga & Mobility',
        brand: 'ZenFlex',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
          },
        ],
        stock: 40,
        soldCount: 44,
        isFeatured: true,
        tags: ['yoga', 'fitness', 'mat'],
      },
    ].map((p) => ({ ...p, slug: slugify(p.name) }));

    const products = await Product.insertMany(productsData);

    await Review.create({
      product: products[0]._id,
      user: customerUser._id,
      rating: 5,
      title: 'Crisp sound and great battery life',
      comment:
        'Noise cancellation blocks out traffic easily and the ear cups stay comfortable during long study sessions.',
      isVerifiedPurchase: true,
    });

    await Order.create({
      orderId: 'ORD-20261210-DEMO01',
      user: customerUser._id,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          image: products[0].images[0].url,
          price: products[0].price,
          quantity: 1,
        },
      ],
      shippingAddress: customerUser.addresses[0],
      paymentMethod: 'COD',
      paymentInfo: { status: 'pending' },
      itemsPrice: products[0].price,
      shippingPrice: 0,
      taxPrice: Math.round(products[0].price * 0.18 * 100) / 100,
      totalPrice: Math.round(products[0].price * 1.18 * 100) / 100,
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Order Placed', note: 'Order placed with Cash on Delivery' },
        { status: 'Confirmed', note: 'Order confirmed by store' },
        { status: 'Processing', note: 'Packed at Anand warehouse' },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express' },
      ],
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    });

    console.log('Seed completed successfully!');
    console.log('Seeded users: admin@novacart.com and customer@novacart.com');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();

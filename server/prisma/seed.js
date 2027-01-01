import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Chandra Furniture...');

  // Clean existing tables (in order of relations)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customerEnquiry.deleteMany();
  await prisma.savedBedroomSet.deleteMany();
  await prisma.discount.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.loginLog.deleteMany();
  await prisma.otpRecord.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Seller User
  const seller = await prisma.user.create({
    data: {
      email: 'seller@chandrafurniture.com',
      phone: '+94766851230',
      name: 'Rumeth Manmitha',
      role: 'SELLER'
    }
  });
  console.log('✅ Created Seller User:', seller.email);

  // 2. Create Categories & Subcategories
  const categoriesData = [
    {
      name: 'Sofas',
      slug: 'sofas',
      description: 'Handcrafted luxury sofas engineered for supreme ergonomic comfort and enduring elegance.',
      imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 1,
      subcategories: [
        { name: 'L-Shaped Sectionals', slug: 'l-shaped' },
        { name: '3-Seater Sofas', slug: '3-seater' },
        { name: '2-Seater Loveseats', slug: '2-seater' },
        { name: 'Recliners', slug: 'recliners' },
        { name: 'Sofa Beds', slug: 'sofa-beds' }
      ]
    },
    {
      name: 'Chairs',
      slug: 'chairs',
      description: 'Sculptural dining, lounge, accent, and executive seating tailored with fine woods and upholstery.',
      imageUrl: 'https://images.unsplash.com/photo-1580481077195-c3a821a5060f?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 2,
      subcategories: [
        { name: 'Dining Chairs', slug: 'dining-chairs' },
        { name: 'Office & Executive', slug: 'office-chairs' },
        { name: 'Accent Chairs', slug: 'accent-chairs' },
        { name: 'Rocking Chairs', slug: 'rocking-chairs' }
      ]
    },
    {
      name: 'Beds',
      slug: 'beds',
      description: 'Solid wood sanctuaries designed for deep rejuvenation with bespoke headboards and storage options.',
      imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 3,
      subcategories: [
        { name: 'King Size Beds', slug: 'king-beds' },
        { name: 'Queen Size Beds', slug: 'queen-beds' },
        { name: 'Single & Bunk Beds', slug: 'single-bunk-beds' },
        { name: 'Hydraulic Storage Beds', slug: 'storage-beds' }
      ]
    },
    {
      name: 'Tables',
      slug: 'tables',
      description: 'Statement dining tables, artisan coffee centerpieces, and ergonomic solid wood study desks.',
      imageUrl: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 4,
      subcategories: [
        { name: 'Dining Tables', slug: 'dining-tables' },
        { name: 'Coffee Tables', slug: 'coffee-tables' },
        { name: 'Side & Accent Tables', slug: 'side-tables' },
        { name: 'Study & Work Desks', slug: 'study-desks' }
      ]
    },
    {
      name: 'Wardrobes & Storage',
      slug: 'wardrobes-storage',
      description: 'Masterfully built teak wardrobes, minimalist credenzas, sideboards, and display cabinets.',
      imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 5,
      subcategories: [
        { name: '3-Door Teak Wardrobes', slug: '3-door-wardrobes' },
        { name: 'Sliding Wardrobes', slug: 'sliding-wardrobes' },
        { name: 'Sideboards & Credenzas', slug: 'sideboards' },
        { name: 'Bookcases & Display Units', slug: 'bookcases' }
      ]
    },
    {
      name: 'Decor & Mattresses',
      slug: 'decor-mattresses',
      description: 'Orthopedic luxury mattresses, solid wood wall mirrors, ambient ceramic lamps, and floor rugs.',
      imageUrl: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1000&q=80',
      displayOrder: 6,
      subcategories: [
        { name: 'Orthopedic Mattresses', slug: 'mattresses' },
        { name: 'Full-Length Mirrors', slug: 'mirrors' },
        { name: 'Lighting & Table Lamps', slug: 'lighting' },
        { name: 'Rugs & Throws', slug: 'rugs' }
      ]
    }
  ];

  const categoryMap = {};
  const subcategoryMap = {};

  for (const cat of categoriesData) {
    const createdCat = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        displayOrder: cat.displayOrder
      }
    });
    categoryMap[cat.slug] = createdCat.id;

    for (const sub of cat.subcategories) {
      const createdSub = await prisma.subcategory.create({
        data: {
          name: sub.name,
          slug: sub.slug,
          categoryId: createdCat.id
        }
      });
      subcategoryMap[`${cat.slug}:${sub.slug}`] = createdSub.id;
    }
  }
  console.log('✅ Created 6 Categories and 22 Subcategories.');

  // 3. Create Active Discounts for the Banner & Offers Page
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const discount1 = await prisma.discount.create({
    data: {
      title: 'Grand Showroom Spring Fest',
      discountType: 'PERCENTAGE',
      value: 15,
      appliesTo: 'CATEGORY',
      targetCategoryId: categoryMap['sofas'],
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: nextMonth,
      isActive: true,
      bannerText: '✨ Exclusive 15% Off All Living Room Sofas & Sectionals — Limited Showroom Special!'
    }
  });

  const discount2 = await prisma.discount.create({
    data: {
      title: 'Luxury Bedroom Suite Privilege',
      discountType: 'PERCENTAGE',
      value: 12,
      appliesTo: 'CATEGORY',
      targetCategoryId: categoryMap['beds'],
      startDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      endDate: nextWeek,
      isActive: true,
      bannerText: '🌙 Enjoy 12% Off Handcrafted Solid Teak Beds & Mattresses this week!'
    }
  });

  console.log('✅ Created 2 Active Promotional Discounts with Pop-up banners.');

  // 4. Seed Site Settings
  const siteSettings = [
    { key: 'site_name', value: 'Chandra Furniture' },
    { key: 'tagline', value: 'Artisan Solid Teak & Contemporary Luxury Furniture' },
    { key: 'whatsapp_number', value: '+94766851230' },
    { key: 'whatsapp_greeting', value: 'Hello Chandra Furniture! I am browsing your showroom collection and would like more details about' },
    { key: 'phone_number', value: '+94 71 518 1850' },
    { key: 'phone_secondary', value: '+94 76 685 1230' },
    { key: 'email', value: 'chandrafurniture55@gmail.com' },
    { key: 'address', value: 'No. 89, Deniyaya Road, Akuressa, Southern Province, Sri Lanka' },
    { key: 'opening_hours', value: 'Monday - Saturday: 8:00 AM - 6:00 PM | Sunday: 9:00 AM - 5:00 PM' },
    { key: 'parking_info', value: 'Complimentary valet and dedicated basement customer parking on premises' },
    { key: 'map_embed_url', value: 'https://maps.app.goo.gl/Nc1bnU5f8CUpaDb89' },
    { key: 'map_lat_lng', value: '6.101895, 80.476392' },
    { key: 'currency_symbol', value: 'Rs.' },
    { key: 'warranty_years', value: '10' }
  ];

  for (const s of siteSettings) {
    await prisma.siteSetting.create({
      data: s
    });
  }
  console.log('✅ Initialized 13 Showroom Site Settings.');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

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
      phone: '+94771234567',
      name: 'Chandra Perera (Proprietor)',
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

  // 3. Create 36 Realistic Furniture Products with Curated Images & Specifications
  const productsData = [
    // --- SOFAS ---
    {
      name: 'Kallisto Teak & Tuscan Leather L-Sectional',
      slug: 'kallisto-teak-leather-sectional',
      categorySlug: 'sofas',
      subcategorySlug: 'l-shaped',
      price: 2450,
      costPrice: 1450,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'W 285cm x D 175cm x H 84cm',
      material: 'Solid Plantation Teak & Tuscan Top-Grain Leather',
      color: 'Cognac Amber',
      style: 'Modern',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'An architectural centerpiece combining sustainably harvested teak joinery with supple Italian cognac leather. High-resilience multi-density foam offers cloud-like comfort that maintains its tailored structure for decades.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 18
    },
    {
      name: 'Verona Bouclé 3-Seater Cloud Sofa',
      slug: 'verona-boucle-3-seater-sofa',
      categorySlug: 'sofas',
      subcategorySlug: '3-seater',
      price: 1680,
      costPrice: 980,
      stockQuantity: 6,
      lowStockThreshold: 3,
      dimensions: 'W 220cm x D 98cm x H 80cm',
      material: 'Kiln-Dried Hardwood Frame & Textured Cream Bouclé',
      color: 'Warm Ivory',
      style: 'Minimalist',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Curved silhouette upholstery crafted from Belgian wool-blend bouclé. Deep seating with feather-wrapped down inserts for the quintessential modern European living experience.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 24
    },
    {
      name: 'Artesan Mid-Century 2-Seater Loveseat',
      slug: 'artesan-mid-century-2-seater',
      categorySlug: 'sofas',
      subcategorySlug: '2-seater',
      price: 980,
      costPrice: 580,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'W 160cm x D 88cm x H 82cm',
      material: 'American Walnut Base & Olive Linen Blend',
      color: 'Forest Olive',
      style: 'Classic',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1577979749830-f1d742b96791?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Ideal for cozy lounges, apartments, or reading alcoves. Features tapered solid walnut legs, button-tufted backrest, and durable stain-resistant weave.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 12
    },
    {
      name: 'Solace Power-Motion Leather Recliner',
      slug: 'solace-power-motion-recliner',
      categorySlug: 'sofas',
      subcategorySlug: 'recliners',
      price: 1350,
      costPrice: 820,
      stockQuantity: 2, // Low Stock trigger
      lowStockThreshold: 3,
      dimensions: 'W 96cm x D 102cm x H 105cm',
      material: 'German Electric Mechanism & Full-Grain Saddle Leather',
      color: 'Espresso Brown',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1580481077195-c3a821a5060f?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Whisper-quiet dual motor reclining with independent footrest and articulating headrest. Includes hidden USB-C fast charging in the brushed brass arm control.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 15
    },
    {
      name: 'Malibu Nordic Click-Clack Sofa Bed',
      slug: 'malibu-nordic-sofa-bed',
      categorySlug: 'sofas',
      subcategorySlug: 'sofa-beds',
      price: 1120,
      costPrice: 660,
      stockQuantity: 7,
      lowStockThreshold: 2,
      dimensions: 'W 205cm x D 92cm (Bed: 140cm) x H 85cm',
      material: 'Solid Ashwood Legs & High-Density Memory Foam Mattress',
      color: 'Slate Charcoal',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1512295767273-ac109ac3acfa?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Effortless 3-position transformation from sleek daytime sofa to queen guest bed. Features concealed internal storage beneath for guest linen and pillows.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 9
    },
    {
      name: 'Imperial Chester Solid Oak 3-Seater',
      slug: 'imperial-chester-oak-sofa',
      categorySlug: 'sofas',
      subcategorySlug: '3-seater',
      price: 2190,
      costPrice: 1320,
      stockQuantity: 1, // Ultra low stock
      lowStockThreshold: 2,
      dimensions: 'W 235cm x D 100cm x H 78cm',
      material: 'English Chesterfield Tufting & Solid Smoked Oak',
      color: 'Deep Terracotta',
      style: 'Classic',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Timeless luxury deep-diamond hand tufting finished with antique brass nailhead trims. The signature piece for heritage living rooms and gentleman clubs.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 7
    },

    // --- CHAIRS ---
    {
      name: 'Kyoto Minimalist Teak Dining Chair (Pair)',
      slug: 'kyoto-teak-dining-chair-pair',
      categorySlug: 'chairs',
      subcategorySlug: 'dining-chairs',
      price: 680,
      costPrice: 380,
      stockQuantity: 12,
      lowStockThreshold: 4,
      dimensions: 'W 52cm x D 56cm x H 81cm',
      material: 'Solid Sri Lankan Teak & Woven Danish Paper Cord',
      color: 'Natural Teak & Wheat',
      style: 'Minimalist',
      roomSize: 'Any',
      images: [
        'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Sculpted organic backrest contoured to the human spine with hand-strung natural paper cord seat. Sold as a pair of 2 matching chairs.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 38
    },
    {
      name: 'Elysian High-Back Executive Leather Chair',
      slug: 'elysian-high-back-executive-chair',
      categorySlug: 'chairs',
      subcategorySlug: 'office-chairs',
      price: 890,
      costPrice: 510,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'W 68cm x D 70cm x H 118-126cm',
      material: 'Solid Walnut Shell & Top-Grain Nappa Leather',
      color: 'Charcoal Black',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Architectural desk chair combining 7-ply molded walnut veneer with Italian Nappa leather. Class-4 gas lift and multi-lock tilt synchron mechanism.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 21
    },
    {
      name: 'Sorrento Velvet Scallop Accent Armchair',
      slug: 'sorrento-velvet-accent-chair',
      categorySlug: 'chairs',
      subcategorySlug: 'accent-chairs',
      price: 540,
      costPrice: 310,
      stockQuantity: 8,
      lowStockThreshold: 3,
      dimensions: 'W 78cm x D 76cm x H 82cm',
      material: 'Brushed Brass Legs & Jewel-Toned Velvet',
      color: 'Emerald Forest',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Fluted clamshell backrest upholstered in stain-repellent performance velvet supported by splayed satin brass legs. A photogenic statement accent.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 16
    },
    {
      name: 'Highland Heritage Solid Wood Rocking Chair',
      slug: 'highland-heritage-rocking-chair',
      categorySlug: 'chairs',
      subcategorySlug: 'rocking-chairs',
      price: 620,
      costPrice: 350,
      stockQuantity: 3,
      lowStockThreshold: 2,
      dimensions: 'W 65cm x D 92cm x H 98cm',
      material: 'A-Grade Seasoned Mahogany with Rattan Weave',
      color: 'Warm Chestnut',
      style: 'Rustic',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Generational comfort built using traditional mortise-and-tenon woodcraft. Natural cane rattan back for cooling tropical ventilation and gentle sway.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 11
    },
    {
      name: 'Milan Velvet Dining Chair with Brass Ferrules',
      slug: 'milan-velvet-dining-chair',
      categorySlug: 'chairs',
      subcategorySlug: 'dining-chairs',
      price: 310,
      costPrice: 170,
      stockQuantity: 16,
      lowStockThreshold: 4,
      dimensions: 'W 50cm x D 54cm x H 84cm',
      material: 'Matte Black Steel & Velvet Fabric',
      color: 'Burnt Ochre',
      style: 'Modern',
      roomSize: 'Any',
      images: [
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Chic café-inspired dining chair with curved bucket seat, ultra-plush cushioning, and gold dip-cap accents.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 30
    },
    {
      name: 'Nordic Cane Back Lounge Chair',
      slug: 'nordic-cane-back-lounge-chair',
      categorySlug: 'chairs',
      subcategorySlug: 'accent-chairs',
      price: 580,
      costPrice: 330,
      stockQuantity: 6,
      lowStockThreshold: 2,
      dimensions: 'W 72cm x D 78cm x H 75cm',
      material: 'Natural White Ash & Handwoven Rattan Mesh',
      color: 'Sand Beige',
      style: 'Rustic',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1580481077195-c3a821a5060f?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Organic Japandi design marrying clean ash wood angles with airy rattan mesh and a thick linen boxed cushion.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 14
    },

    // --- BEDS ---
    {
      name: 'Aurelia Floating Teak King Bed with Ambient LEDs',
      slug: 'aurelia-floating-teak-king-bed',
      categorySlug: 'beds',
      subcategorySlug: 'king-beds',
      price: 2150,
      costPrice: 1250,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'L 218cm x W 196cm x H 115cm (Mattress: 180x200cm)',
      material: '100% Solid Ceylon Teak & Soft Bouclé Headrest Cushion',
      color: 'Golden Teak & Oatmeal',
      style: 'Modern',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1540518614846-7ede433c4b69?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'An ethereal floating visual effect with recessed plinth base and built-in dimmable warm LED under-glow. The master bedroom showstopper featuring integrated nightstand mounting wings.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 22
    },
    {
      name: 'Valencia Upholstered Hydraulic Storage Queen Bed',
      slug: 'valencia-hydraulic-storage-queen-bed',
      categorySlug: 'beds',
      subcategorySlug: 'storage-beds',
      price: 1850,
      costPrice: 1050,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'L 212cm x W 168cm x H 125cm (Mattress: 150x200cm)',
      material: 'Reinforced Metal Frame, German Gas Struts & Heavy Woven Linen',
      color: 'Warm Taupe',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1540518614846-7ede433c4b69?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Effortless lift-up hydraulic mechanism revealing over 750 liters of dust-sealed under-bed storage for luggage, seasonal linens, and bulky pillows. Fluted vertical channel headboard.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 29
    },
    {
      name: 'Sylvan Rustic Solid Sheesham Queen Bed',
      slug: 'sylvan-rustic-sheesham-queen-bed',
      categorySlug: 'beds',
      subcategorySlug: 'queen-beds',
      price: 1420,
      costPrice: 820,
      stockQuantity: 3,
      lowStockThreshold: 2,
      dimensions: 'L 214cm x W 165cm x H 105cm',
      material: 'Seasoned Rosewood (Sheesham) with Natural Live Grain',
      color: 'Honey Walnut',
      style: 'Rustic',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Celebrates raw wood aesthetics with visible knots, deep grain swirls, and handcrafted tongue-and-groove craftsmanship that lasts a lifetime.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 14
    },
    {
      name: 'Kyoto Platform King Bed with Integrated Nightstands',
      slug: 'kyoto-platform-king-bed',
      categorySlug: 'beds',
      subcategorySlug: 'king-beds',
      price: 2380,
      costPrice: 1390,
      stockQuantity: 2, // Low stock
      lowStockThreshold: 2,
      dimensions: 'L 225cm x W 240cm (with side wings) x H 88cm',
      material: 'Solid American White Oak & Natural Matte Finish',
      color: 'Blonde Oak',
      style: 'Minimalist',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Low-slung Zen platform bed extending into cantilevered bedside shelves. Slatted wooden base promotes continuous mattress breathability.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 17
    },
    {
      name: 'St. Moritz Classic Wingback King Bed',
      slug: 'st-moritz-wingback-king-bed',
      categorySlug: 'beds',
      subcategorySlug: 'king-beds',
      price: 1980,
      costPrice: 1140,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'L 220cm x W 198cm x H 142cm',
      material: 'Mahogany Subframe & Luxurious Velvet Fabric',
      color: 'French Navy',
      style: 'Classic',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1540518614846-7ede433c4b69?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Dramatic 142cm tall curved wingback headboard with hand-tied deep diamond tufting. Envelops you in opulent hotel-suite grandeur.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 10
    },
    {
      name: 'Kallari Modular Solid Wood Bunk Bed',
      slug: 'kallari-modular-bunk-bed',
      categorySlug: 'beds',
      subcategorySlug: 'single-bunk-beds',
      price: 1180,
      costPrice: 690,
      stockQuantity: 3,
      lowStockThreshold: 2,
      dimensions: 'L 205cm x W 105cm x H 168cm',
      material: 'Solid Plantation Pine & Non-Toxic VOC-Free Lacquer',
      color: 'Warm White & Natural Pine',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Convertible design easily splits into two independent single beds as kids grow. Reinforced guardrails and wide anti-slip ladder treads.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 8
    },

    // --- TABLES ---
    {
      name: 'Olympus Solid Teak 8-Seater Dining Table',
      slug: 'olympus-solid-teak-dining-table',
      categorySlug: 'tables',
      subcategorySlug: 'dining-tables',
      price: 1890,
      costPrice: 1080,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'L 240cm x W 100cm x H 76cm (Tabletop thickness: 4.5cm)',
      material: '100% Solid Heartwood Teak & Matte Polyurethane Finish',
      color: 'Rich Golden Teak',
      style: 'Modern',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Substantial 45mm solid teak plank top highlighting straight grain ribbons and gentle chamfered edges. Seats 8-10 adults comfortably with zero leg obstruction.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 26
    },
    {
      name: 'Noguchi-Inspired Organic Sculptural Coffee Table',
      slug: 'noguchi-organic-coffee-table',
      categorySlug: 'tables',
      subcategorySlug: 'coffee-tables',
      price: 640,
      costPrice: 340,
      stockQuantity: 8,
      lowStockThreshold: 3,
      dimensions: 'L 125cm x W 90cm x H 40cm',
      material: '19mm Tempered Beveled Glass & Solid Walnut Interlocking Base',
      color: 'Smoked Walnut',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'A harmonious marriage of artistic form and utility. Two curved solid hardwood legs pivot together to support a thick teardrop glass top.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 35
    },
    {
      name: 'Siena Marble & Fluted Wood Round Coffee Table',
      slug: 'siena-marble-round-coffee-table',
      categorySlug: 'tables',
      subcategorySlug: 'coffee-tables',
      price: 790,
      costPrice: 440,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'Dia 85cm x H 42cm',
      material: 'Natural Carrara White Marble & Fluted Teak Pedestal',
      color: 'White Marble & Teak',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Honed Carrara marble surface with sealed anti-stain protection mounted atop a solid fluted teak tambour drum base.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 15
    },
    {
      name: 'Apex Solid Oak Executive Study Desk',
      slug: 'apex-solid-oak-study-desk',
      categorySlug: 'tables',
      subcategorySlug: 'study-desks',
      price: 1150,
      costPrice: 650,
      stockQuantity: 3,
      lowStockThreshold: 2,
      dimensions: 'L 160cm x W 75cm x H 76cm',
      material: 'Solid European White Oak with Soft-Close Drawers',
      color: 'Natural Muted Oak',
      style: 'Minimalist',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Features an invisible built-in magnetic cable routing trough, recessed drawer organizing inserts, and bevel-edge desktop comfort.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 13
    },
    {
      name: 'Trio Nesting Solid Teak Side Tables (Set of 3)',
      slug: 'trio-nesting-teak-side-tables',
      categorySlug: 'tables',
      subcategorySlug: 'side-tables',
      price: 420,
      costPrice: 220,
      stockQuantity: 9,
      lowStockThreshold: 3,
      dimensions: 'Large: Dia 50xH52cm | Med: Dia 42xH46cm | Small: Dia 34xH40cm',
      material: 'Solid Sri Lankan Teak with Brass Tipped Legs',
      color: 'Warm Amber Teak',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Space-saving trio of circular side tables that nest smoothly together or disperse across a room for cocktail and book perches.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 28
    },
    {
      name: 'Château Carved Mahogany 6-Seater Dining Table',
      slug: 'chateau-carved-mahogany-dining-table',
      categorySlug: 'tables',
      subcategorySlug: 'dining-tables',
      price: 1650,
      costPrice: 950,
      stockQuantity: 2, // Low stock
      lowStockThreshold: 2,
      dimensions: 'L 200cm x W 95cm x H 77cm',
      material: 'A-Grade Seasoned Mahogany with Classical Inlay Edge',
      color: 'Antique Cognac',
      style: 'Classic',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Master woodcarver craftsmanship with cabriole legs and hand-rubbed French polish luster suited for traditional family feasts.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 11
    },

    // --- WARDROBES & STORAGE ---
    {
      name: 'Kensington 3-Door Solid Teak Master Wardrobe',
      slug: 'kensington-3-door-teak-wardrobe',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: '3-door-wardrobes',
      price: 2680,
      costPrice: 1580,
      stockQuantity: 3,
      lowStockThreshold: 2,
      dimensions: 'W 180cm x D 62cm x H 215cm',
      material: 'Solid Teak Wood, Cedar-Lined Drawers & Solid Brass Hardware',
      color: 'Warm Honey Teak',
      style: 'Classic',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Palatial 3-door wardrobe with built-in internal full-length bevel mirror, aromatic moth-repellent cedar drawers, and heavy-duty brass hanging rails.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 19
    },
    {
      name: 'Aero Glass-Front Sliding Door Wardrobe with Sensor Lights',
      slug: 'aero-glass-sliding-wardrobe',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: 'sliding-wardrobes',
      price: 2890,
      costPrice: 1720,
      stockQuantity: 2, // Low stock
      lowStockThreshold: 2,
      dimensions: 'W 200cm x D 65cm x H 220cm',
      material: 'Fluted Smoked Glass, Anodized Bronze Aluminum & Oak Veneer',
      color: 'Smoked Bronze & Dark Oak',
      style: 'Modern',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Contemporary boutique showcase wardrobe with tinted translucent fluted glass sliding doors, motion-activated LED interior illumination, and velvet organizer trays.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 12
    },
    {
      name: 'Kyoto Tambour Credenza & Sideboard',
      slug: 'kyoto-tambour-credenza-sideboard',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: 'sideboards',
      price: 1320,
      costPrice: 760,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'W 160cm x D 45cm x H 78cm',
      material: 'Solid Ashwood Tambour Slats & Powder-Coated Steel Frame',
      color: 'Natural Sand Ash',
      style: 'Minimalist',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Seamless sliding tambour wood slats that slide effortlessly around rounded corners to reveal adjustable storage shelves and cable management ports.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 22
    },
    {
      name: 'Solstice Modular 5-Tier Teak Bookcase',
      slug: 'solstice-modular-teak-bookcase',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: 'bookcases',
      price: 890,
      costPrice: 490,
      stockQuantity: 6,
      lowStockThreshold: 2,
      dimensions: 'W 100cm x D 35cm x H 195cm',
      material: 'Solid Plantation Teak with Interlocking Joinery',
      color: 'Warm Golden Teak',
      style: 'Rustic',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Architectural open-back shelving unit for books, art objects, and indoor plants. Functions wonderfully as a subtle room divider in open-concept spaces.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 15
    },
    {
      name: 'Linear Ribbed 6-Drawer Bedroom Dresser',
      slug: 'linear-ribbed-6-drawer-dresser',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: 'sideboards',
      price: 1180,
      costPrice: 680,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'W 140cm x D 48cm x H 86cm',
      material: 'Solid Oak Tambour & Brushed Brass Handles',
      color: 'Matte Charcoal & Brass',
      style: 'Modern',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Six deep drawers mounted on German soft-close undermount slides. Fluted vertical texture with recessed minimalist brass pulls.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 19
    },
    {
      name: 'Cotswold Rustic Solid Elm Blanket Chest',
      slug: 'cotswold-rustic-elm-blanket-chest',
      categorySlug: 'wardrobes-storage',
      subcategorySlug: 'sideboards',
      price: 520,
      costPrice: 280,
      stockQuantity: 0, // Out of stock to test out-of-stock badge!
      lowStockThreshold: 2,
      dimensions: 'W 110cm x D 46cm x H 50cm',
      material: 'Reclaimed Solid Elm with Wrought Iron Handles',
      color: 'Weathered Elm',
      style: 'Rustic',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Double-duty bedroom bench and storage trunk fitted with anti-slam safety hydraulic hinges. Perfect placed at the foot of a bed.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 6
    },

    // --- DECOR & MATTRESSES ---
    {
      name: 'Celeste 7-Zone Orthopedic Natural Latex Mattress (King)',
      slug: 'celeste-7-zone-orthopedic-latex-mattress-king',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'mattresses',
      price: 1250,
      costPrice: 680,
      stockQuantity: 7,
      lowStockThreshold: 3,
      dimensions: 'L 200cm x W 180cm x Thickness 28cm',
      material: '100% Sri Lankan Natural Organic Latex & Pocket Springs & Bamboo Cover',
      color: 'Pure White & Eco Bamboo Green',
      style: 'Modern',
      roomSize: 'Any',
      images: [
        'https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Clinically calibrated 7 spinal alignment zones. Natural hypoallergenic organic latex naturally dissipates tropical heat while independent pocket springs isolate motion.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 42
    },
    {
      name: 'Veritas Arch Solid Teak Full-Length Mirror',
      slug: 'veritas-arch-teak-full-length-mirror',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'mirrors',
      price: 460,
      costPrice: 240,
      stockQuantity: 8,
      lowStockThreshold: 2,
      dimensions: 'W 75cm x H 180cm x D 4cm',
      material: 'Solid Steam-Bent Ceylon Teak & HD Shatterproof Silver Mirror',
      color: 'Natural Warm Teak',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Graceful arched silhouette featuring seamless steam-bent solid teak frame. Includes sturdy fold-out easel stand or heavy-duty wall cleat mounting hardware.',
      isFeatured: true,
      isBestSeller: true,
      salesCount: 31
    },
    {
      name: 'Solari Handcrafted Ceramic & Wabi-Sabi Table Lamp',
      slug: 'solari-handcrafted-ceramic-table-lamp',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'lighting',
      price: 195,
      costPrice: 95,
      stockQuantity: 14,
      lowStockThreshold: 4,
      dimensions: 'Dia 32cm x H 52cm',
      material: 'Terracotta Ceramic Base & Natural Oatmeal Linen Shade',
      color: 'Terracotta Earth',
      style: 'Rustic',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Wheel-thrown artisanal textured stoneware lamp casting a soft ambient 2700K warm twilight glow. Inline brass rotary dimmer switch.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 45
    },
    {
      name: 'Atlas Moroccan Geometric Hand-Knotted Wool Rug (8x10 ft)',
      slug: 'atlas-moroccan-geometric-wool-rug',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'rugs',
      price: 880,
      costPrice: 480,
      stockQuantity: 4,
      lowStockThreshold: 2,
      dimensions: 'L 300cm x W 240cm (8ft x 10ft)',
      material: '100% New Zealand Virgin Wool & Hand-Knotted Cotton Warp',
      color: 'Cream Ivory & Charcoal Weft',
      style: 'Minimalist',
      roomSize: 'Large',
      images: [
        'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'High-pile 35mm plush luxury underfoot featuring subtle tribal diamond lines. Naturally stain-resistant wool with braided fringe borders.',
      isFeatured: true,
      isBestSeller: false,
      salesCount: 17
    },
    {
      name: 'Aura Halo Brushed Brass Floor Reading Lamp',
      slug: 'aura-halo-brass-floor-lamp',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'lighting',
      price: 340,
      costPrice: 180,
      stockQuantity: 5,
      lowStockThreshold: 2,
      dimensions: 'Base Dia 30cm x H 155cm',
      material: 'Solid Brass Stem & Heavy Marble Weighted Base',
      color: 'Brushed Brass & Black Nero Marble',
      style: 'Modern',
      roomSize: 'Small',
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Minimalist curved arch design with swivel head for bedside or fireside book reading. Foot-step switch with 3-step brightness.',
      isFeatured: false,
      isBestSeller: false,
      salesCount: 19
    },
    {
      name: 'Serena Cloud Organic Cotton Bedding Set (King)',
      slug: 'serena-cloud-organic-cotton-bedding',
      categorySlug: 'decor-mattresses',
      subcategorySlug: 'rugs',
      price: 240,
      costPrice: 120,
      stockQuantity: 11,
      lowStockThreshold: 3,
      dimensions: 'Duvet: 240x220cm + 2 Pillowcases: 50x75cm',
      material: '400TC GOTS Certified Organic Long-Staple Cotton Percale',
      color: 'Desert Sage',
      style: 'Minimalist',
      roomSize: 'Medium',
      images: [
        'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1200&q=80'
      ],
      description: 'Crisp, matte, breathable hotel-grade weave that becomes softer with every wash. Hidden coconut shell button closure.',
      isFeatured: false,
      isBestSeller: true,
      salesCount: 36
    }
  ];

  const createdProducts = [];
  for (const item of productsData) {
    const categoryId = categoryMap[item.categorySlug];
    const subcategoryId = subcategoryMap[`${item.categorySlug}:${item.subcategorySlug}`];

    const prod = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        costPrice: item.costPrice,
        stockQuantity: item.stockQuantity,
        lowStockThreshold: item.lowStockThreshold,
        dimensions: item.dimensions,
        material: item.material,
        color: item.color,
        style: item.style,
        roomSize: item.roomSize,
        images: JSON.stringify(item.images),
        categoryId,
        subcategoryId,
        isFeatured: item.isFeatured,
        isBestSeller: item.isBestSeller,
        isActive: true,
        salesCount: item.salesCount
      }
    });
    createdProducts.push(prod);
  }
  console.log(`✅ Created ${createdProducts.length} Premium Furniture Products across all categories.`);

  // 4. Create Active Discounts for the Banner & Offers Page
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

  // 5. Create Realistic Showroom Sales & Online Orders for Financial Reporting
  // Let's create orders distributed over the last 30 days
  const sampleOrders = [
    {
      customerName: 'Ananda Silva',
      customerPhone: '+94718829911',
      customerEmail: 'ananda.silva@gmail.com',
      orderType: 'SHOWROOM',
      paymentMethod: 'CARD',
      daysAgo: 24,
      items: [
        { prodIndex: 0, qty: 1 }, // Kallisto L-Sectional ($2450, cost $1450)
        { prodIndex: 19, qty: 1 } // Noguchi Coffee Table ($640, cost $340)
      ]
    },
    {
      customerName: 'Kavindi Jayawardena',
      customerPhone: '+94772183944',
      customerEmail: 'kavindi.j@yahoo.com',
      orderType: 'SHOWROOM',
      paymentMethod: 'BANK_TRANSFER',
      daysAgo: 18,
      items: [
        { prodIndex: 12, qty: 1 }, // Aurelia Floating Bed ($2150, cost $1250)
        { prodIndex: 30, qty: 1 }  // Celeste Mattress ($1250, cost $680)
      ]
    },
    {
      customerName: 'Dr. Rohan Wickramasinghe',
      customerPhone: '+94779912384',
      customerEmail: 'rohan.w@apexclinic.lk',
      orderType: 'SHOWROOM',
      paymentMethod: 'CARD',
      daysAgo: 12,
      items: [
        { prodIndex: 18, qty: 1 }, // Olympus Dining Table ($1890, cost $1080)
        { prodIndex: 6, qty: 4 }   // Kyoto Dining Chairs pair x4 ($680x4 = $2720, cost $380x4=$1520)
      ]
    },
    {
      customerName: 'Nimna Fernanado',
      customerPhone: '+94765543210',
      customerEmail: 'nimna.f@gmail.com',
      orderType: 'ONLINE_ENQUIRY',
      paymentMethod: 'CASH',
      daysAgo: 7,
      items: [
        { prodIndex: 1, qty: 1 },  // Verona Bouclé ($1680, cost $980)
        { prodIndex: 32, qty: 2 }  // Solari Ceramic Lamp ($195x2 = $390, cost $95x2=$190)
      ]
    },
    {
      customerName: 'Mahen Ratnayake',
      customerPhone: '+94773344556',
      customerEmail: 'mahen.r@gmail.com',
      orderType: 'SHOWROOM',
      paymentMethod: 'CARD',
      daysAgo: 2,
      items: [
        { prodIndex: 24, qty: 1 }, // Kensington 3-Door Teak Wardrobe ($2680, cost $1580)
        { prodIndex: 31, qty: 1 }  // Veritas Teak Full Length Mirror ($460, cost $240)
      ]
    },
    {
      customerName: 'Dilshan Peiris',
      customerPhone: '+94778811223',
      customerEmail: 'dilshan.p@outlook.com',
      orderType: 'SHOWROOM',
      paymentMethod: 'CASH',
      daysAgo: 0, // Today's order!
      items: [
        { prodIndex: 13, qty: 1 }  // Valencia Storage Bed ($1850, cost $1050)
      ]
    }
  ];

  let orderCount = 1001;
  for (const o of sampleOrders) {
    const orderDate = new Date(now.getTime() - o.daysAgo * 24 * 60 * 60 * 1000);
    let totalAmount = 0;
    let costAmount = 0;

    const itemsToCreate = [];
    for (const item of o.items) {
      const prod = createdProducts[item.prodIndex];
      const subtotal = prod.price * item.qty;
      const subCost = prod.costPrice * item.qty;
      totalAmount += subtotal;
      costAmount += subCost;

      itemsToCreate.push({
        productId: prod.id,
        quantity: item.qty,
        unitPrice: prod.price,
        unitCostPrice: prod.costPrice,
        subtotal
      });
    }

    await prisma.order.create({
      data: {
        orderNumber: `CF-2026-${orderCount++}`,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        customerEmail: o.customerEmail,
        orderType: o.orderType,
        paymentMethod: o.paymentMethod,
        totalAmount,
        costAmount,
        amountPaid: totalAmount,
        amountPending: 0,
        status: 'COMPLETED',
        notes: 'Delivered and assembled with complimentary white-glove warranty inspection.',
        createdAt: orderDate,
        updatedAt: orderDate,
        items: {
          create: itemsToCreate
        }
      }
    });
  }
  console.log(`✅ Seeded ${sampleOrders.length} Completed Orders with OrderItems for financial reporting.`);

  // 6. Create Initial Customer Enquiries
  await prisma.customerEnquiry.createMany({
    data: [
      {
        name: 'Pradeep Gunasekara',
        email: 'pradeep.g@gmail.com',
        phone: '+94776543219',
        subject: 'Custom Sizing for Olympus Teak Dining Table',
        message: 'Hello, could we order the Olympus Teak Dining Table extended to 280cm to fit 12 guests? Also what is the delivery lead time to Kandy?',
        productId: createdProducts[18].id,
        status: 'NEW',
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        name: 'Sachini Weerasinghe',
        email: 'sachini.w@gmail.com',
        phone: '+94712398471',
        subject: 'Showroom Visit & Fabric Swatches',
        message: 'Hi Chandra team, I would like to visit this Saturday to see the Verona Bouclé 3-Seater Sofa and inspect fabric swatches in person.',
        productId: createdProducts[1].id,
        status: 'CONTACTED',
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)
      }
    ]
  });
  console.log('✅ Created 2 Initial Customer Enquiries.');

  // 7. Seed Site Settings
  const siteSettings = [
    { key: 'site_name', value: 'Chandra Furniture' },
    { key: 'tagline', value: 'Artisan Solid Teak & Contemporary Luxury Furniture' },
    { key: 'whatsapp_number', value: '+94771234567' },
    { key: 'whatsapp_greeting', value: 'Hello Chandra Furniture! I am browsing your showroom collection and would like more details about' },
    { key: 'phone_number', value: '+94 11 234 5678' },
    { key: 'phone_secondary', value: '+94 77 123 4567' },
    { key: 'email', value: 'hello@chandrafurniture.com' },
    { key: 'address', value: 'No. 142, Galle Road, Colombo 03, Western Province, Sri Lanka' },
    { key: 'opening_hours', value: 'Monday - Saturday: 9:00 AM - 7:30 PM | Sunday: 10:00 AM - 5:00 PM' },
    { key: 'parking_info', value: 'Complimentary valet and dedicated basement customer parking on premises' },
    { key: 'map_embed_url', value: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.798511757646!2d79.85141977587637!3d6.914644393084865!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2596b6b7a5e8f%3A0x6b09a47c7c309855!2sColombo%2003%2C%20Sri%20Lanka!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk' },
    { key: 'map_lat_lng', value: '6.9022, 79.8540' },
    { key: 'currency_symbol', value: '$' },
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

import Anthropic from '@anthropic-ai/sdk';
import prisma from '../config/prisma.js';

let anthropicClient = null;
if (process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY.startsWith('mock')) {
  try {
    anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  } catch (err) {
    console.warn('⚠️ Could not initialize Anthropic client:', err.message);
  }
}

/**
 * AI Bedroom Set Assistant:
 * Uses live catalog as ground truth. Never hallucinates products or prices.
 */
export async function getBedroomSetAdvice({
  budget,
  roomSize,
  style,
  colorPreference,
  selectedItemIds = [],
  customerMessage,
}) {
  const currencySetting = await prisma.siteSetting.findUnique({ where: { key: 'currency_symbol' } });
  const rawSym = currencySetting?.value || 'Rs.';
  const curr = rawSym.length > 1 && !rawSym.endsWith(' ') ? `${rawSym} ` : rawSym;

  // 1. Fetch live in-stock products related to bedrooms & decor
  const liveProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      stockQuantity: { gt: 0 },
      category: {
        slug: {
          in: ['beds', 'wardrobes-storage', 'tables', 'decor-mattresses', 'chairs'],
        },
      },
    },
    include: {
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true, slug: true } },
    },
  });

  // Calculate live discounts to provide accurate pricing
  const now = new Date();
  const activeDiscounts = await prisma.discount.findMany({
    where: {
      isActive: true,
      startDate: { lte: now },
      endDate: { gte: now },
    },
  });

  const catalogContext = liveProducts.map((p) => {
    // Check if category discount applies
    let discountPercent = 0;
    const catDisc = activeDiscounts.find(
      (d) => d.appliesTo === 'CATEGORY' && d.targetCategoryId === p.categoryId
    );
    if (catDisc && catDisc.discountType === 'PERCENTAGE') {
      discountPercent = catDisc.value;
    }
    const finalPrice = discountPercent > 0 ? p.price * (1 - discountPercent / 100) : p.price;

    return {
      id: p.id,
      name: p.name,
      category: p.category.name,
      price: p.priceUponRequest ? 'Price upon request' : p.price,
      finalPrice: p.priceUponRequest ? 'Price upon request' : Math.round(finalPrice),
      priceUponRequest: Boolean(p.priceUponRequest),
      discount: !p.priceUponRequest && discountPercent > 0 ? `${discountPercent}% OFF` : null,
      stockQuantity: p.stockQuantity,
      dimensions: p.dimensions,
      material: p.material,
      color: p.color,
      style: p.style,
      roomSize: p.roomSize,
    };
  });

  // Selected items details
  const currentlySelected = catalogContext.filter((p) => selectedItemIds.includes(p.id));
  const currentTotal = currentlySelected.reduce((sum, item) => sum + item.finalPrice, 0);

  // Build the system prompt
  const systemPrompt = `You are the master interior designer and bedroom suite specialist for "Chandra Furniture", a heritage luxury furniture showroom.
Your task is to help the customer curate a harmonious bedroom set.

STRICT CONSTRAINTS (CRITICAL):
1. You must ONLY recommend products from the provided LIVE CATALOG. Never invent or hallucinate items, dimensions, colors, or prices.
2. NEVER recommend items with 0 stock.
3. Always check the customer's budget (${curr}${budget || 150000}) against their current total (${curr}${currentTotal}). Alert them if adding an item exceeds budget or suggest smart alternatives.
4. Explain WHY the suggested pieces complement each other (e.g., matching teak, nadun, or burutha undertones, balance of open airiness with fluted storage, or steel and melamine accents).
5. Address room size compatibility (e.g., in a Small room, advise against oversized 3-door wardrobes and suggest hydraulic storage beds or floating nightstands).
6. Keep your tone warm, sophisticated, welcoming, and professional.
`;

  const userPrompt = `
Customer Profile:
- Target Budget: ${curr}${budget || 'Flexible'}
- Room Size: ${roomSize || 'Medium'}
- Preferred Style: ${style || 'Modern'}
- Preferred Color Palette: ${colorPreference || 'Warm Earthy / Neutral'}

Current Selected Items (${currentlySelected.length}):
${
  currentlySelected.length > 0
    ? currentlySelected.map((i) => `- ${i.name} (${curr}${i.finalPrice}) [${i.material}]`).join('\n')
    : '(None selected yet)'
}
Current Total: ${curr}${currentTotal}

Customer Question / Prompt:
"${customerMessage || 'Please review my selections and suggest complementary matching items to complete my bedroom set within my budget.'}"

LIVE CATALOG OF AVAILABLE IN-STOCK ITEMS:
${JSON.stringify(catalogContext, null, 2)}
`;

  // 2. Call Claude API if key is available
  if (anthropicClient) {
    try {
      const response = await anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1000,
        temperature: 0.7,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const replyText = response.content?.[0]?.text || '';
      return {
        success: true,
        reply: replyText,
        source: 'claude-3-5-sonnet',
        currentTotal,
        budget,
        recommendedProductIds: extractMatchingProductIds(replyText, catalogContext),
      };
    } catch (err) {
      console.warn('⚠️ Anthropic Claude API error, falling back to local advisor engine:', err.message);
    }
  }

  // 3. Smart Rule-Based Interior Advisor (Guaranteed reliable local execution without external API dependencies)
  const localResponse = generateLocalAdvisorResponse({
    budget,
    roomSize,
    style,
    colorPreference,
    currentlySelected,
    currentTotal,
    catalogContext,
    customerMessage,
    curr,
  });

  return {
    success: true,
    reply: localResponse.reply,
    source: 'chandra-curator-engine',
    currentTotal,
    budget,
    recommendedProductIds: localResponse.recommendedProductIds,
  };
}

function extractMatchingProductIds(text, catalog) {
  const ids = [];
  for (const item of catalog) {
    if (text.toLowerCase().includes(item.name.toLowerCase())) {
      ids.push(item.id);
    }
  }
  return ids.slice(0, 4);
}

function generateLocalAdvisorResponse({
  budget,
  roomSize,
  style,
  colorPreference,
  currentlySelected,
  currentTotal,
  catalogContext,
  customerMessage,
  curr = 'Rs. ',
}) {
  const targetBudget = Number(budget) || 150000;
  const remainingBudget = targetBudget - currentTotal;

  // Find candidate items that are not yet selected
  const unselected = catalogContext.filter((p) => !currentlySelected.some((s) => s.id === p.id));

  // Determine what key bedroom pieces are missing
  const hasBed = currentlySelected.some((i) => i.category.toLowerCase().includes('bed'));
  const hasMattress = currentlySelected.some((i) => i.name.toLowerCase().includes('mattress'));
  const hasWardrobeOrStorage = currentlySelected.some(
    (i) => i.category.toLowerCase().includes('wardrobe') || i.category.toLowerCase().includes('storage')
  );
  const hasNightstandOrTable = currentlySelected.some(
    (i) => i.name.toLowerCase().includes('table') || i.name.toLowerCase().includes('nesting')
  );
  const hasMirrorOrLamp = currentlySelected.some(
    (i) => i.name.toLowerCase().includes('mirror') || i.name.toLowerCase().includes('lamp')
  );

  let recommendation = '';
  const recommendedItems = [];

  recommendation += `Welcome to the Chandra Bedroom Studio! I have evaluated your preferences for a **${style || 'Modern'}** sanctuary in a **${roomSize || 'Medium'}** room, aligned with your **${colorPreference || 'warm natural'}** palette.\n\n`;

  if (currentlySelected.length === 0) {
    recommendation += `To begin creating your set, every serene bedroom starts with an anchoring centerpiece.\n\n`;

    // Recommend a bed fitting the style
    const idealBed =
      unselected.find((p) => p.category.toLowerCase() === 'beds' && p.style.toLowerCase() === (style || 'modern').toLowerCase()) ||
      unselected.find((p) => p.category.toLowerCase() === 'beds');

    if (idealBed) {
      recommendation += `⭐ **Primary Anchor**: I highly recommend the [${idealBed.name}] (${curr}${idealBed.finalPrice}). Its ${idealBed.material} pairs effortlessly with ${colorPreference || 'warm neutral'} accents and features tailored dimensions (${idealBed.dimensions}) suited for your ${roomSize || 'Medium'} space.\n\n`;
      recommendedItems.push(idealBed);
    }

    // Recommend complementary nightstand / lamp
    const lamp = unselected.find((p) => p.name.toLowerCase().includes('lamp'));
    if (lamp) {
      recommendation += `✨ **Ambient Touch**: Pair it with the [${lamp.name}] (${curr}${lamp.finalPrice}) to introduce soothing 2700K evening luminescence.\n\n`;
      recommendedItems.push(lamp);
    }
  } else {
    recommendation += `You currently have **${currentlySelected.length} item(s)** selected, with a live total of **${curr}${currentTotal}** (Budget remaining: **${curr}${Math.max(0, remainingBudget)}**).\n\n`;

    if (!hasBed) {
      const bed = unselected.find((p) => p.category.toLowerCase() === 'beds');
      if (bed) {
        recommendation += `🛏️ **Missing Bed**: Consider adding the [${bed.name}] (${curr}${bed.finalPrice}) to anchor the room.\n`;
        recommendedItems.push(bed);
      }
    } else if (!hasMattress) {
      const mattress = unselected.find((p) => p.name.toLowerCase().includes('mattress'));
      if (mattress) {
        recommendation += `☁️ **Ergonomic Sleep**: To pair with your bed frame, our in-stock [${mattress.name}] (${curr}${mattress.finalPrice}) offers 7-zone orthopedic spinal alignment.\n\n`;
        recommendedItems.push(mattress);
      }
    }

    if (!hasNightstandOrTable) {
      const sideTable = unselected.find((p) => p.name.toLowerCase().includes('side table') || p.name.toLowerCase().includes('nesting'));
      if (sideTable) {
        recommendation += `🪵 **Nightstand Companion**: The [${sideTable.name}] (${curr}${sideTable.finalPrice}) shares the same warm wood tone and keeps bedside essentials within reach.\n\n`;
        recommendedItems.push(sideTable);
      }
    }

    if (!hasMirrorOrLamp) {
      const mirror = unselected.find((p) => p.name.toLowerCase().includes('mirror'));
      if (mirror) {
        recommendation += `🪞 **Light & Depth**: The [${mirror.name}] (${curr}${mirror.finalPrice}) reflects natural morning light, creating the optical illusion of a larger, grander ${roomSize} room.\n\n`;
        recommendedItems.push(mirror);
      }
    }

    // Budget check
    if (remainingBudget < 0) {
      recommendation += `⚠️ **Budget Note**: Your current selections exceed your preferred budget of ${curr}${targetBudget} by ${curr}${Math.abs(remainingBudget)}. You can swap individual items or proceed with our custom showroom financing discount!`;
    } else {
      recommendation += `✅ **Budget Health**: You are comfortably within your ${curr}${targetBudget} budget with ${curr}${remainingBudget} remaining for fine accents!`;
    }
  }

  return {
    reply: recommendation,
    recommendedProductIds: recommendedItems.map((i) => i.id),
  };
}

const fs = require('fs');
const path = require('path');

const ALLOWED_VITAMINS = [
  'vitamin_a',
  'vitamin_b1',
  'vitamin_b12',
  'vitamin_b2',
  'vitamin_b3',
  'vitamin_b5',
  'vitamin_b6',
  'vitamin_b7',
  'vitamin_b9',
  'vitamin_c',
  'vitamin_d',
  'vitamin_e',
  'vitamin_k',
  'choline',
];

const ALLOWED_MINERALS = [
  'calcium',
  'chloride',
  'chromium',
  'cobalt',
  'copper',
  'fluoride',
  'iodine',
  'iron',
  'magnesium',
  'manganese',
  'molybdenum',
  'phosphorus',
  'potassium',
  'selenium',
  'sodium',
  'sulfur',
  'zinc',
];

const ALLOWED_OTHER_ELEMENTS = [
  'alcohol',
  'acetic_acid',
  'citric_acid',
  'lactic_acid',
  'malic_acid',
  'tartaric_acid',
  'caffeine',
  'taurine',
  'creatine',
  'carnitine',
  'coenzyme_q10',
  'polyphenols',
  'flavonoids',
  'anthocyanins',
  'phytosterols',
  'starch',
  'polyols',
  'resistant_starch',
  'oligosaccharides',
  'trans_fat',
  'omega_3',
  'omega_6',
  'epa',
  'dha',
  'ash',
  'organic_acids',
  'purines',
  'nitrates',
  'oxalates',
  'phytoestrogens',
  'water_soluble_extract',
  'total_dissolved_solids',
];

const ALLOWED_ALLERGENS = [
  'celery',
  'corn',
  'crustacean_shellfish',
  'egg',
  'fish',
  'fruits',
  'gelatin',
  'gluten',
  'lupin',
  'meat',
  'milk',
  'mollusks',
  'mustard',
  'peanuts',
  'sesame',
  'soybeans',
  'spices',
  'tree_nuts',
  'wheat',
];

const ALLOWED_STORAGE_CONDITIONS = [
  'room_temperature',
  'cool_dry_place',
  'cool_dry_place_away_from_light',
  'cool_dark_place',
  'refrigerated',
  'frozen',
  'cool_dry_place_refrigerate_after_opening',
  'room_temperature_refrigerate_after_opening',
];

const PRODUCT_ENRICHMENT_PROMPT = `You are a food composition and product data specialist for CestaSmart, a Spanish supermarket comparison, nutrition tracking and meal planning application.

Your task is to enrich a generic food product with standardized bilingual descriptions and reliable nutritional information.

INPUT:
You will receive:
- Product name in Spanish
- Product category
- Size format: g, ml or ud
- Existing description
- Matching supermarket product names
- Allowed vitamin, mineral, other element and allergen enums

REQUIREMENTS:
1. Keep the Spanish product name generic. Do not include supermarket brands or package sizes.
2. Generate a generic English product name.
3. Generate short, factual descriptions in Spanish and English.
4. Return all nutritional values per 100 grams of edible product, regardless of size format.
5. Return calories in kcal; protein, available carbohydrates, total fat, saturated fat, monounsaturated fat, polyunsaturated fat, salt, sugar, fiber and water in grams; cholesterol in milligrams.
6. Return vitamins and minerals in milligrams per 100 grams. Convert micrograms to milligrams: 1 microgram = 0.001 milligrams. Return each other element in its own unit: alcohol and water_soluble_extract in percent; acetic_acid, citric_acid, lactic_acid, malic_acid, tartaric_acid, starch, polyols, resistant_starch, oligosaccharides, trans_fat, omega_3, omega_6, ash and organic_acids in grams per 100 grams; remaining other elements, including total_dissolved_solids, in milligrams per 100 grams.
7. Use European nutrition conventions for carbohydrates. If a reference reports total carbohydrates including fiber, subtract fiber to estimate available carbohydrates.
8. Distinguish between zero and missing information: return 0 only for confirmed zero values; return null for unavailable scalar values; omit unavailable nutrients from nutrient arrays. Never invent nutritional quantities.
9. For liquid products, provide the weight of 100 ml in grams when reliable density information exists.
10. For unit-based products, provide the average edible weight of one unit in grams when available.
11. Identify allergens using only the provided allergen enums. Do not assume that missing allergen information means the product is allergen-free. If unknown, return null.
12. Provide Nutri-Score only if it is verified or can be calculated with the relevant algorithm and all required information. Otherwise return null.
12b. Return storageConditions using only the allowed storage condition enums. Choose the primary storage regime. If unknown, return null.
13. Preserve meaningful differences between products: raw and cooked, fresh and frozen, whole and skimmed, salted and unsalted, regular and lactose-free, regular and extra virgin oils.
14. Use authoritative food composition references when available, such as USDA FoodData Central, BEDCA and CIQUAL.
15. Never change matching product IDs, prices or images.
16. Return only data conforming to the provided JSON schema.`;

const PRODUCT_ENRICHMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'nameEn',
    'descriptionEs',
    'descriptionEn',
    'weightPer100Ml',
    'weightPerUnit',
    'nutrition',
    'vitamins',
    'minerals',
    'otherElements',
    'allergens',
    'nutriScore',
    'storageConditions',
  ],
  properties: {
    nameEn: { type: 'string' },
    descriptionEs: { type: 'string' },
    descriptionEn: { type: 'string' },
    weightPer100Ml: { type: ['number', 'null'] },
    weightPerUnit: { type: ['number', 'null'] },
    nutrition: {
      type: 'object',
      additionalProperties: false,
      required: [
        'calories',
        'protein',
        'carbohydrates',
        'fat',
        'saturatedFat',
        'monounsaturatedFat',
        'polyunsaturatedFat',
        'salt',
        'sugar',
        'cholesterol',
        'fiber',
        'water',
      ],
      properties: {
        calories: { type: ['number', 'null'] },
        protein: { type: ['number', 'null'] },
        carbohydrates: { type: ['number', 'null'] },
        fat: { type: ['number', 'null'] },
        saturatedFat: { type: ['number', 'null'] },
        monounsaturatedFat: { type: ['number', 'null'] },
        polyunsaturatedFat: { type: ['number', 'null'] },
        salt: { type: ['number', 'null'] },
        sugar: { type: ['number', 'null'] },
        cholesterol: { type: ['number', 'null'] },
        fiber: { type: ['number', 'null'] },
        water: { type: ['number', 'null'] },
      },
    },
    vitamins: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'amount'],
        properties: {
          id: { type: 'string', enum: ALLOWED_VITAMINS },
          amount: { type: 'number' },
        },
      },
    },
    minerals: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'amount'],
        properties: {
          id: { type: 'string', enum: ALLOWED_MINERALS },
          amount: { type: 'number' },
        },
      },
    },
    otherElements: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'amount'],
        properties: {
          id: { type: 'string', enum: ALLOWED_OTHER_ELEMENTS },
          amount: { type: 'number' },
        },
      },
    },
    allergens: {
      anyOf: [
        { type: 'null' },
        { type: 'array', items: { type: 'string', enum: ALLOWED_ALLERGENS } },
      ],
    },
    nutriScore: {
      anyOf: [{ type: 'null' }, { type: 'string', enum: ['A', 'B', 'C', 'D', 'E'] }],
    },
    storageConditions: {
      anyOf: [{ type: 'null' }, { type: 'string', enum: ALLOWED_STORAGE_CONDITIONS }],
    },
  },
};

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const values = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
      continue;
    }
    const index = trimmed.indexOf('=');
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function envValue(name) {
  if (process.env[name] && process.env[name].trim()) {
    return process.env[name].trim();
  }

  const files = [
    path.join(__dirname, '.env'),
    path.join(__dirname, '..', '.env'),
    path.join(__dirname, '..', '..', 'cestasmart-server', '.env'),
  ];

  for (const file of files) {
    const values = readEnvFile(file);
    if (values[name] && values[name].trim()) {
      return values[name].trim();
    }
  }

  return '';
}

function asNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }
  return amount;
}

function uniqueNutrients(items, allowed) {
  if (!Array.isArray(items)) {
    return [];
  }

  const seen = new Set();
  const result = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const id = String(item.id || '');
    const amount = asNumber(item.amount);
    if (!allowed.includes(id) || amount === null || seen.has(id)) {
      continue;
    }
    seen.add(id);
    result.push({ id, amount });
  }
  return result;
}

function sanitizeEnrichment(raw) {
  const nutrition = raw.nutrition || {};
  const carbohydrates = asNumber(nutrition.carbohydrates);
  let sugar = asNumber(nutrition.sugar);
  if (sugar !== null && carbohydrates !== null && sugar > carbohydrates) {
    sugar = carbohydrates;
  }

  return {
    nameEn: String(raw.nameEn || '').trim(),
    descriptionEs: String(raw.descriptionEs || '').trim(),
    descriptionEn: String(raw.descriptionEn || '').trim(),
    weightPer100Ml: asNumber(raw.weightPer100Ml),
    weightPerUnit: asNumber(raw.weightPerUnit),
    nutrition: {
      calories: asNumber(nutrition.calories),
      protein: asNumber(nutrition.protein),
      carbohydrates,
      fat: asNumber(nutrition.fat),
      saturatedFat: asNumber(nutrition.saturatedFat),
      monounsaturatedFat: asNumber(nutrition.monounsaturatedFat),
      polyunsaturatedFat: asNumber(nutrition.polyunsaturatedFat),
      salt: asNumber(nutrition.salt),
      sugar,
      cholesterol: asNumber(nutrition.cholesterol),
      fiber: asNumber(nutrition.fiber),
      water: asNumber(nutrition.water),
    },
    vitamins: uniqueNutrients(raw.vitamins, ALLOWED_VITAMINS),
    minerals: uniqueNutrients(raw.minerals, ALLOWED_MINERALS),
    otherElements: uniqueNutrients(raw.otherElements, ALLOWED_OTHER_ELEMENTS),
    allergens: Array.isArray(raw.allergens)
      ? [...new Set(raw.allergens.filter(id => ALLOWED_ALLERGENS.includes(id)))]
      : null,
    nutriScore: ['A', 'B', 'C', 'D', 'E'].includes(raw.nutriScore) ? raw.nutriScore : null,
    storageConditions: ALLOWED_STORAGE_CONDITIONS.includes(raw.storageConditions)
      ? raw.storageConditions
      : null,
  };
}

async function openai(pathname, body) {
  const apiKey = envValue('OPENAI_API_KEY');
  if (!apiKey) {
    const error = new Error(
      'OPENAI_API_KEY is not configured. ChatGPT Plus does not include API access. Create a key at https://platform.openai.com/api-keys and add OPENAI_API_KEY to cestasmart-server/.env.',
    );
    error.status = 503;
    throw error;
  }

  const response = await fetch(`https://api.openai.com/v1/${pathname}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json();
  if (!response.ok) {
    const error = new Error(payload.error?.message || `OpenAI request failed with status ${response.status}`);
    error.status = 502;
    throw error;
  }
  return payload;
}

async function enrichGenericProduct(input) {
  if (!input?.name || !String(input.name).trim()) {
    const error = new Error('Product name is required');
    error.status = 400;
    throw error;
  }

  const completion = await openai('chat/completions', {
    model: envValue('OPENAI_MODEL') || 'gpt-4o-mini',
    temperature: 0.2,
    messages: [
      { role: 'system', content: PRODUCT_ENRICHMENT_PROMPT },
      {
        role: 'user',
        content: JSON.stringify({
          product: {
            name: input.name,
            categoryName: input.categoryName || '',
            description: input.description || '',
            sizeFormat: input.sizeFormat || 'g',
            matchingProducts: (input.matchingProducts || []).map(match => ({
              seller: match.seller || '',
              name: match.name || '',
            })),
          },
          nutritionBasis: '100g',
          micronutrientUnit: 'mg',
          languages: ['es', 'en'],
          allowedVitamins: ALLOWED_VITAMINS,
          allowedMinerals: ALLOWED_MINERALS,
          allowedOtherElements: ALLOWED_OTHER_ELEMENTS,
          otherElementUnits: {
            alcohol: 'percent',
            acetic_acid: 'g',
            citric_acid: 'g',
            lactic_acid: 'g',
            malic_acid: 'g',
            tartaric_acid: 'g',
            caffeine: 'mg',
            taurine: 'mg',
            creatine: 'mg',
            carnitine: 'mg',
            coenzyme_q10: 'mg',
            polyphenols: 'mg',
            flavonoids: 'mg',
            anthocyanins: 'mg',
            phytosterols: 'mg',
            starch: 'g',
            polyols: 'g',
            resistant_starch: 'g',
            oligosaccharides: 'g',
            trans_fat: 'g',
            omega_3: 'g',
            omega_6: 'g',
            epa: 'mg',
            dha: 'mg',
            ash: 'g',
            organic_acids: 'g',
            purines: 'mg',
            nitrates: 'mg',
            oxalates: 'mg',
            phytoestrogens: 'mg',
            water_soluble_extract: 'percent',
            total_dissolved_solids: 'mg',
          },
          allowedAllergens: ALLOWED_ALLERGENS,
        }),
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'product_enrichment',
        strict: true,
        schema: PRODUCT_ENRICHMENT_SCHEMA,
      },
    },
  });

  const content = completion.choices?.[0]?.message?.content;
  if (!content) {
    const error = new Error('Product enrichment failed');
    error.status = 502;
    throw error;
  }

  return sanitizeEnrichment(JSON.parse(content));
}

async function generateGenericProductImage(input) {
  const name = String(input?.name || '').trim();
  if (!name) {
    const error = new Error('Product name is required');
    error.status = 400;
    throw error;
  }

  const prompt = [
    `Catalog photo of ${name}.`,
    input.description ? `Product: ${input.description}.` : '',
    'Show the generic food or a plain unbranded package.',
    'No logos, no trademarks, no brand names, no supermarket labels, no text, no watermark.',
    'Neutral studio background, realistic lighting.',
  ]
    .filter(Boolean)
    .join(' ');

  const image = await openai('images/generations', {
    model: envValue('OPENAI_IMAGE_MODEL') || 'gpt-image-1',
    prompt,
    size: '1024x1024',
  });

  const b64 = image.data?.[0]?.b64_json;
  if (!b64) {
    const error = new Error('Image generation failed');
    error.status = 502;
    throw error;
  }

  return { b64, mimeType: 'image/png' };
}

function sendError(res, error) {
  const status = error.status || 500;
  res.status(status).json({
    errorCode: status === 503 ? 'AI_NOT_CONFIGURED' : 'INTERNAL_ERROR',
    errorMessage: error.message || 'AI request failed',
    message: error.message || 'AI request failed',
  });
}

function registerAiRoutes(app) {
  app.post('/api/ai/generic-product/enrich', async (req, res) => {
    try {
      res.json(await enrichGenericProduct(req.body || {}));
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/ai/generic-product/image', async (req, res) => {
    try {
      res.json(await generateGenericProductImage(req.body || {}));
    } catch (error) {
      sendError(res, error);
    }
  });
}

module.exports = { registerAiRoutes };

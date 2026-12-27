import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const sources = [
  {
    input: path.join(root, 'public/resources/carrefour/redux/products.json'),
    output: path.join(root, 'public/resources/carrefour/redux/products-small.json'),
  },
  {
    input: path.join(root, 'public/resources/mercadona/redux/products.json'),
    output: path.join(root, 'public/resources/mercadona/redux/products-small.json'),
  },
];

const toSmallProduct = product => ({
  id: String(product.id ?? ''),
  image: product.image || product.thumbnail || '',
  name: product.name || '',
  price: typeof product.price === 'number' ? product.price : Number(product.price) || 0,
  productLink: product.productLink || '',
  sizeFormat: product.sizeFormat || '',
  size: typeof product.size === 'number' ? product.size : Number(product.size) || 0,
});

const collectCategoryGroups = (categories, productsById, groups, usedProductIds) => {
  for (const category of categories || []) {
    const productIds = category.productIds || [];
    if (productIds.length > 0) {
      const categoryProducts = [];
      for (const productId of productIds) {
        const product = productsById.get(String(productId));
        if (!product) {
          continue;
        }
        usedProductIds.add(String(product.id));
        categoryProducts.push(toSmallProduct(product));
      }

      if (categoryProducts.length > 0) {
        groups.push({
          categoryName: category.name || '',
          categoryProducts,
        });
      }
    }

    if (category.categories?.length) {
      collectCategoryGroups(category.categories, productsById, groups, usedProductIds);
    }
  }
};

const simplifyCatalog = catalog => {
  const productsById = new Map(
    (catalog.products || []).map(product => [String(product.id), product])
  );
  const groups = [];
  const usedProductIds = new Set();

  collectCategoryGroups(catalog.categories || [], productsById, groups, usedProductIds);

  const uncategorized = (catalog.products || [])
    .filter(product => !usedProductIds.has(String(product.id)))
    .map(toSmallProduct);

  if (uncategorized.length > 0) {
    groups.push({
      categoryName: 'Uncategorized',
      categoryProducts: uncategorized,
    });
  }

  return {
    date: catalog.date || new Date().toISOString(),
    seller: catalog.seller || '',
    products: groups,
  };
};

const simplifyFile = async ({ input, output }) => {
  const catalog = JSON.parse(await readFile(input, 'utf8'));
  const simplified = simplifyCatalog(catalog);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(simplified, null, 2)}\n`, 'utf8');

  const productCount = simplified.products.reduce(
    (total, group) => total + group.categoryProducts.length,
    0
  );

  console.log(
    `Wrote ${simplified.products.length} categories and ${productCount} products to ${path.relative(root, output)}`
  );
};

const main = async () => {
  for (const source of sources) {
    await simplifyFile(source);
  }
};

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

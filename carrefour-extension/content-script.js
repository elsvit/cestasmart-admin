console.log('🚀 Content script is loading...');
console.log('📍 Current URL:', window.location.href);
console.log('📅 Timestamp:', new Date().toISOString());

class CarrefourScraper {
  constructor() {
    this.data = {
      categories: [],
      products: [],
      date: new Date().toISOString(),
    };
    console.log('🔧 CarrefourScraper initialized');
  }

  // Scrape categories from the main page
  async scrapeCategories() {
    try {
      console.log('📂 Starting category scraping for La despensa...');
      console.log('📍 Current URL:', window.location.href);

      // Check if we're on the right page
      if (!window.location.href.includes('carrefour.es')) {
        return {
          success: false,
          message: 'Not on Carrefour website',
        };
      }

      // Wait for the page to be fully loaded
      await this.waitForPageLoad();

      // First, try to find and navigate to La Despensa if we're not already there
      if (!window.location.href.includes('la-despensa')) {
        console.log(' Looking for La Despensa link...');

        // Look for La Despensa link
        const despensaLink = document.querySelector('a[href*="la-despensa"], a[href*="despensa"]');

        if (despensaLink) {
          console.log('🔄 Navigating to La Despensa...');
          window.location.href = despensaLink.href;

          // Wait for navigation to complete
          await this.waitForPageLoad();
          await this.delay(2000); // Wait for page to fully load
        }
      }

      // Now look for categories in the nav-second-level-categories
      console.log('🔍 Looking for categories in nav-second-level-categories...');

      const categoryContainer = document.querySelector('.nav-second-level-categories');

      if (!categoryContainer) {
        console.log('❌ nav-second-level-categories container not found');
        return {
          success: false,
          message: 'La Despensa categories container not found',
        };
      }

      // Look for category links within the nav-second-level-categories
      const categoryElements = categoryContainer.querySelectorAll(
        'a[href*="/supermercado/"], a[href*="carrefour.es"]'
      );

      console.log(`🔍 Found ${categoryElements.length} category elements`);

      const categories = [];
      const seenUrls = new Set(); // To avoid duplicates

      categoryElements.forEach((element, index) => {
        const name = element.textContent?.trim();
        const url = element.href;

        // Only include categories that are valid
        if (name && url && url.includes('carrefour.es') && !seenUrls.has(url)) {
          seenUrls.add(url);
          categories.push({
            id: `cat_${index}`,
            name,
            url,
          });
          console.log(` Found category: ${name} - ${url}`);
        }
      });

      console.log(` Found ${categories.length} unique categories in La Despensa`);

      // Save categories to storage
      this.data.categories = categories;

      return {
        success: true,
        message: `Found ${categories.length} categories in La Despensa`,
        data: categories,
      };
    } catch (error) {
      console.error('❌ Error scraping categories:', error);
      return {
        success: false,
        message: 'Failed to scrape categories',
        error: error.message,
      };
    }
  }

  // Scrape products from current page
  async scrapeCurrentPageProducts() {
    try {
      console.log('📄 Starting current page product scraping...');

      // Wait for the page to be fully loaded
      await this.waitForPageLoad();

      // Look for the product list container first
      const productListContainer = document.querySelector('.product-card-list__list');

      if (!productListContainer) {
        console.log('📄 No product list container found');
        return {
          success: true,
          message: 'No product list container found on this page',
          data: [],
        };
      }

      // Look for product elements only within the product list container
      const productElements = productListContainer.querySelectorAll(
        '.product-card, .product-item, [data-testid*="product"]'
      );
      const products = [];

      productElements.forEach((element, index) => {
        try {
          const nameElement = element.querySelector('.product-name, .product-title, h3, h4');
          const priceElement = element.querySelector(
            '.product-price, .price, [data-testid*="price"]'
          );
          const imageElement = element.querySelector('img');
          const linkElement = element.querySelector('a');

          const name = nameElement?.textContent?.trim();
          const price = priceElement?.textContent?.trim();
          const imageUrl = imageElement?.src || imageElement?.getAttribute('data-src');
          const productUrl = linkElement?.href;

          if (name && price) {
            products.push({
              id: `prod_${index}`,
              name,
              price,
              imageUrl,
              productUrl,
              date: new Date().toISOString(),
            });
          }
        } catch (productError) {
          console.error('❌ Error processing product element:', productError);
        }
      });

      console.log(`📄 Found ${products.length} products on current page`);

      return {
        success: true,
        message: `Found ${products.length} products`,
        data: products,
      };
    } catch (error) {
      console.error('❌ Error scraping current page products:', error);
      return {
        success: false,
        message: 'Failed to scrape current page products',
        error: error.message,
      };
    }
  }

  // New method: Scrape all categories without navigation
  async scrapeAllCategoriesWithoutNavigation() {
    try {
      console.log('🚀 Starting category scraping without navigation...');

      // First, get all categories
      const categoriesResult = await this.scrapeCategories();
      if (!categoriesResult.success) {
        return categoriesResult;
      }

      const categories = categoriesResult.data;
      console.log(` Found ${categories.length} categories to process`);

      const allProducts = {};
      let processedCount = 0;
      const processedUrls = new Set(); // Track processed URLs to avoid duplicates

      // Process each category by making fetch requests instead of navigation
      for (const category of categories) {
        try {
          // Skip if already processed
          if (processedUrls.has(category.url)) {
            console.log(`⏭️ Skipping already processed category: ${category.name}`);
            continue;
          }

          console.log(
            `🔄 Processing category: ${category.name} (${processedCount + 1}/${categories.length})`
          );

          // Mark as processed
          processedUrls.add(category.url);

          // Make a fetch request to get the category page content
          const response = await fetch(category.url);
          const html = await response.text();

          // Create a temporary DOM to parse the HTML
          const parser = new DOMParser();
          const doc = parser.parseFromString(html, 'text/html');

          // Check if there are subcategories in the navigation
          const subcategoryElements = doc.querySelectorAll(
            '.nav-second-level-categories__slide a, .nav-second-level-categories a'
          );

          if (subcategoryElements.length > 0) {
            console.log(`📂 Found ${subcategoryElements.length} subcategories in ${category.name}`);

            let subcategoryCount = 0;
            const processedSubUrls = new Set(); // Track processed subcategory URLs

            // Process each subcategory
            for (const subElement of subcategoryElements) {
              try {
                const subName = subElement.textContent?.trim();
                const subUrl = subElement.href;

                // Skip if already processed
                if (processedSubUrls.has(subUrl)) {
                  console.log(`⏭️ Skipping already processed subcategory: ${subName}`);
                  continue;
                }

                if (subName && subUrl && subUrl.includes('carrefour.es')) {
                  // Mark as processed
                  processedSubUrls.add(subUrl);

                  // Fetch subcategory page
                  const subResponse = await fetch(subUrl);
                  const subHtml = await subResponse.text();
                  const subDoc = parser.parseFromString(subHtml, 'text/html');

                  // Scrape products from subcategory page (only from product-card-list)
                  const products = this.extractProductsFromHTML(subDoc);

                  if (products.length > 0) {
                    const categoryId = `${category.id}_sub_${subcategoryCount}`;
                    allProducts[categoryId] = {
                      categoryName: category.name,
                      subcategoryName: subName,
                      products: products,
                    };
                  } else {
                    console.log(`⚠️ No products found in subcategory: ${subName}`);
                  }

                  subcategoryCount++;

                  // Add delay between subcategories
                  await this.delay(1000);
                }
              } catch (subError) {
                console.error(`❌ Error processing subcategory:`, subError);
              }
            }

            console.log(
              `✅ Finished scanning CATEGORY: ${category.name} with ${subcategoryCount} subcategories`
            );
          } else {
            // No subcategories, scrape products directly from category page
            const products = this.extractProductsFromHTML(doc);

            if (products.length > 0) {
              allProducts[category.id] = {
                categoryName: category.name,
                subcategoryName: null,
                products: products,
              };
              console.log(`✅ Scraped ${products.length} products from category: ${category.name}`);

              // Log each product found in this category
              console.log(`📦 Products in category "${category.name}":`);
              products.forEach((product, idx) => {
                console.log(
                  `  ${idx + 1}. ${product.name} - ${product.price || 'No price'} - ${product.pricePerUnit || 'No unit price'}`
                );
              });
            } else {
              console.log(`⚠️ No products found in category: ${category.name}`);
            }

            console.log(`✅ Finished scanning CATEGORY: ${category.name} (no subcategories)`);
          }

          processedCount++;
          console.log(`🎯 Progress: ${processedCount}/${categories.length} categories completed`);

          // Add delay between categories
          await this.delay(2000);
        } catch (categoryError) {
          console.error(`❌ Error processing category ${category.name}:`, categoryError);
          processedCount++;
          console.log(`❌ Failed to scan category: ${category.name}`);
        }
      }

      console.log(
        `🎉 All categories scanning completed! Processed ${processedCount}/${categories.length} categories`
      );

      // Save the data
      const finalData = {
        date: new Date().toISOString(),
        totalCategories: categories.length,
        processedCategories: processedCount,
        products: allProducts,
      };

      // Download the data
      this.downloadData(finalData, 'carrefour-all-categories-products.json');

      return {
        success: true,
        message: `Successfully scraped ${processedCount} categories`,
        data: finalData,
      };
    } catch (error) {
      console.error('❌ Error in scrapeAllCategoriesWithoutNavigation:', error);
      return {
        success: false,
        message: 'Failed to scrape all categories',
        error: error.message,
      };
    }
  }

  // New method: Scrape specific fresh products categories
  async scrapeFreshProductsCategories() {
    try {
      console.log('🥬 Starting fresh products category scraping...');

      // Define the specific categories to scan
      const targetCategories = [
        {
          id: 'cat20002',
          name: 'Productos frescos',
          url: 'https://www.carrefour.es/supermercado/productos-frescos/cat20002/c',
          categories: [
            {
              id: 'productos-frescos_carnicera',
              name: 'Carnicería',
            },
            {
              id: 'productos-frescos_pescadera',
              name: 'Pescadería',
            },
            {
              id: 'productos-frescos_frutas',
              name: 'Frutas',
            },
            {
              id: 'productos-frescos_verduras_y_hortalizas',
              name: 'Verduras y hortalizas',
            },
            {
              id: 'productos-frescos_charcuteria',
              name: 'Charcutería',
            },
            {
              id: 'productos-frescos_quesos',
              name: 'Quesos',
            },
            {
              id: 'productos-frescos_panaderia_tradicional',
              name: 'Panadería Tradicional',
            },
            {
              id: 'productos-frescos_charcuteria_y_quesos_al_corte',
              name: 'Charcutería y Quesos al Corte',
            },
            {
              id: 'productos-frescos_sushi_del_dia',
              name: 'Sushi del Día',
            },
            {
              id: 'productos-frescos_platos_preparados_cocinados',
              name: 'Platos Preparados Cocinados',
            },
          ],
        },
        {
          id: 'cat20001',
          name: 'La despensa',
          url: 'https://www.carrefour.es/supermercado/la-despensa/cat20001/c',
          categories: [
            {
              id: 'la-despensa_alimentacion',
              name: 'Alimentación',
            },
            {
              id: 'la-despensa_lacteos',
              name: 'Lácteos',
            },
            {
              id: 'la-despensa_desayuno',
              name: 'Desayuno',
            },
            {
              id: 'la-despensa_yogures_y_postres',
              name: 'Yogures y Postres',
            },
            {
              id: 'la-despensa_dulce',
              name: 'Dulce',
            },
            {
              id: 'la-despensa_panaderia_bolleria_y_pasteleria',
              name: 'Panaderia, Bollería y Pastelería',
            },
            {
              id: 'la-despensa_conservas_sopas_y_precocinados',
              name: 'Conservas, Sopas y Precocinados',
            },
            {
              id: 'la-despensa_aperitivos',
              name: 'Aperitivos',
            },
            {
              id: 'la-despensa_huevos',
              name: 'Huevos',
            },
          ],
        },
        {
          id: 'cat20003',
          name: 'Bebidas',
          url: 'https://www.carrefour.es/supermercado/bebidas/cat20003/c',
          categories: [
            {
              id: 'bebidas_cerveza',
              name: 'Cerveza',
            },
            {
              id: 'bebidas_bodega',
              name: 'Bodega',
            },
            {
              id: 'bebidas_refresco',
              name: 'Refrescos',
            },
            {
              id: 'bebidas_agua_y_zumos',
              name: 'Aguas y Zumos',
            },
            {
              id: 'bebidas_alcoholes',
              name: 'Alcoholes',
            },
            {
              id: 'bebidas_cava_y_champagne',
              name: 'Cava y Champagne',
            },
            {
              id: 'bebidas_licores_y_cremas',
              name: 'Licores y Cremas',
            },
            {
              id: 'bebidas_sidra',
              name: 'Sidra',
            },
          ],
        },
      ];

      console.log(` Targeting ${targetCategories.length} specific fresh product categories:`);
      targetCategories.forEach((cat, index) => {
        console.log(`  ${index + 1}. ${cat.name} - ${cat.url}`);
      });

      const allProducts = {};
      const categories = [];
      let processedCount = 0;

      // Global tracking sets to avoid opening any category twice
      const processedUrls = new Set(); // Track all processed URLs globally
      const existingProductIds = new Set(); // Track existing product IDs globally
      const existingProductLinks = new Set(); // Track existing product links globally
      const processedCategoryNames = new Set(); // Track processed category names globally
      const processedSubcategoryNames = new Set(); // Track processed subcategory names globally

      // Process each target category
      for (let i = 0; i < targetCategories.length; i++) {
        const mainCategory = targetCategories[i];

        try {
          // Skip if already processed
          if (processedUrls.has(mainCategory.url)) {
            console.log(`⏭️ Skipping already processed main category: ${mainCategory.name}`);
            continue;
          }

          console.log(
            `\n [${i + 1}/${targetCategories.length}] Processing main category: ${mainCategory.name}`
          );
          console.log(`📍 URL: ${mainCategory.url}`);

          // Mark as processed
          processedUrls.add(mainCategory.url);

          // Make a fetch request to get the main category page content
          console.log(`📡 Fetching main category page...`);
          const response = await fetch(mainCategory.url);

          if (!response.ok) {
            console.error(`❌ HTTP error! status: ${response.status} for ${mainCategory.url}`);
            continue;
          }

          const html = await response.text();
          console.log(
            `✅ Successfully fetched ${html.length} characters from ${mainCategory.name}`
          );

          // Create a temporary DOM to parse the HTML
          const parser = new DOMParser();
          const doc = parser.parseFromString(html, 'text/html');

          // Create main category object
          const mainCategoryObj = {
            name: mainCategory.name,
            id: this.generateIdFromName(mainCategory.name),
            categories: [],
          };

          // Find subcategories directly using nav-second-level-categories
          const subcategoryElements = doc.querySelectorAll('.nav-second-level-categories a');

          console.log(
            `🔍 Found ${subcategoryElements.length} subcategory elements for ${mainCategory.name}`
          );

          // Log all available subcategory names for debugging
          console.log('Available subcategories:');
          subcategoryElements.forEach((element, index) => {
            const name = element.textContent?.trim();
            const title = element
              .closest('.nav-second-level-categories__slide')
              ?.getAttribute('title');
            console.log(`  ${index + 1}. "${name}" (title: "${title}")`);
          });

          // Only process the predefined categories from targetCategories array
          console.log(
            `📂 Processing ${mainCategory.categories.length} predefined categories for ${mainCategory.name}`
          );

          let categoryCount = 0;

          // Process only the predefined categories from targetCategories
          for (const predefinedCategory of mainCategory.categories) {
            try {
              console.log(`🔄 Processing predefined category: ${predefinedCategory.name}`);

              // Skip if already processed
              if (processedCategoryNames.has(predefinedCategory.name)) {
                console.log(
                  `⏭️ Skipping already processed predefined category: ${predefinedCategory.name}`
                );
                continue;
              }

              // Find the actual subcategory element that matches the predefined category name
              let subcategoryElement = null;
              for (const element of subcategoryElements) {
                const subcategoryName = element.textContent?.trim();
                const subcategoryTitle = element
                  .closest('.nav-second-level-categories__slide')
                  ?.getAttribute('title');

                // Try to match by name or title
                if (
                  subcategoryName === predefinedCategory.name ||
                  subcategoryTitle === predefinedCategory.name
                ) {
                  subcategoryElement = element;
                  break;
                }
              }

              if (!subcategoryElement) {
                console.log(
                  `⚠️ Could not find subcategory element for: ${predefinedCategory.name}`
                );
                continue;
              }

              const categoryUrl = subcategoryElement.href;
              console.log(`📍 Category URL: ${categoryUrl}`);

              // Mark as processed globally
              processedCategoryNames.add(predefinedCategory.name);

              // Fetch category page (this is where the category becomes first-level)
              const categoryResponse = await fetch(categoryUrl);
              if (!categoryResponse.ok) {
                console.error(
                  `❌ HTTP error! status: ${categoryResponse.status} for category ${predefinedCategory.name}`
                );
                continue;
              }

              const categoryHtml = await categoryResponse.text();
              const categoryDoc = parser.parseFromString(categoryHtml, 'text/html');

              // Now find subcategories on this category page using nav-second-level-categories
              const categorySubcategoryElements = categoryDoc.querySelectorAll(
                '.nav-second-level-categories a'
              );

              console.log(
                `🔍 Found ${categorySubcategoryElements.length} subcategory elements for category: ${predefinedCategory.name}`
              );

              // Create category object
              const categoryObj = {
                name: predefinedCategory.name,
                id: predefinedCategory.id,
                subcategories: [],
              };

              if (categorySubcategoryElements.length > 0) {
                console.log(
                  `📂 Found ${categorySubcategoryElements.length} subcategories in category: ${predefinedCategory.name}`
                );

                // Filter out duplicate subcategories by URL and name before processing
                const uniqueSubcategoryElements = [];
                const seenSubcategoryUrls = new Set();
                const seenSubcategoryNames = new Set();

                categorySubcategoryElements.forEach(element => {
                  const url = element.href;
                  const name = element.textContent?.trim();

                  // Skip if URL or name already seen globally
                  if (
                    seenSubcategoryUrls.has(url) ||
                    seenSubcategoryNames.has(name) ||
                    processedUrls.has(url) ||
                    processedSubcategoryNames.has(name)
                  ) {
                    console.log(`⏭️ Skipping duplicate subcategory: ${name} (URL: ${url})`);
                    return;
                  }

                  seenSubcategoryUrls.add(url);
                  seenSubcategoryNames.add(name);
                  uniqueSubcategoryElements.push(element);
                });

                console.log(
                  `📂 Processing ${uniqueSubcategoryElements.length} unique subcategories (${categorySubcategoryElements.length - uniqueSubcategoryElements.length} duplicates removed)`
                );

                let subcategoryCount = 0;

                // Process each unique subcategory
                for (const subcategoryElement of uniqueSubcategoryElements) {
                  try {
                    const subcategoryName = subcategoryElement.textContent?.trim();
                    const subcategoryUrl = subcategoryElement.href;

                    // Skip if already processed globally
                    if (
                      processedUrls.has(subcategoryUrl) ||
                      processedSubcategoryNames.has(subcategoryName)
                    ) {
                      console.log(
                        `⏭️ Skipping already processed subcategory: ${subcategoryName} (URL: ${subcategoryUrl})`
                      );
                      continue;
                    }

                    // Skip categories with "Ofertas en" in the name
                    if (subcategoryName && subcategoryName.includes('Ofertas en')) {
                      console.log(`⏭️ Skipping "Ofertas en" subcategory: ${subcategoryName}`);
                      continue;
                    }

                    if (
                      subcategoryName &&
                      subcategoryUrl &&
                      subcategoryUrl.includes('carrefour.es')
                    ) {
                      console.log(
                        `🔄 Processing subcategory: ${subcategoryName} (URL: ${subcategoryUrl})`
                      );

                      // Mark as processed globally
                      processedUrls.add(subcategoryUrl);
                      processedSubcategoryNames.add(subcategoryName);

                      // Fetch subcategory page
                      const subcategoryResponse = await fetch(subcategoryUrl);
                      if (!subcategoryResponse.ok) {
                        console.error(
                          `❌ HTTP error! status: ${subcategoryResponse.status} for subcategory ${subcategoryName}`
                        );
                        continue;
                      }

                      const subcategoryHtml = await subcategoryResponse.text();
                      const subcategoryDoc = parser.parseFromString(subcategoryHtml, 'text/html');

                      // Scrape products from subcategory page using product-card-list
                      const products = this.extractProductsFromHTML(subcategoryDoc);

                      if (products.length > 0) {
                        // Filter out duplicate products and add unique ones
                        const uniqueProducts = [];
                        const productIds = [];

                        products.forEach((product, productIndex) => {
                          // Extract product ID from nameLink
                          const productIdFromLink = this.extractProductIdFromUrl(product.nameLink);

                          // Check if product already exists globally
                          if (
                            existingProductIds.has(productIdFromLink) ||
                            existingProductLinks.has(product.nameLink)
                          ) {
                            console.log(
                              `⏭️ Skipping duplicate product: ${product.name} (ID: ${productIdFromLink})`
                            );
                            return;
                          }

                          // Mark as processed globally
                          existingProductIds.add(productIdFromLink);
                          existingProductLinks.add(product.nameLink);

                          // Create product object in the previous format
                          const productObj = {
                            id: `prod_${productIndex}`,
                            name: product.name,
                            price: product.price,
                            pricePerUnit: product.pricePerUnit,
                            imageUrl: product.imageUrl,
                            nameLink: product.nameLink,
                            date: new Date().toISOString(),
                          };

                          // Store in allProducts with the product ID as key
                          allProducts[productIdFromLink] = productObj;
                          uniqueProducts.push(productObj);
                          productIds.push(productIdFromLink);
                        });

                        if (uniqueProducts.length > 0) {
                          // Create subcategory object
                          const subcategoryObj = {
                            name: subcategoryName,
                            id: this.generateIdFromName(subcategoryName),
                            products: productIds,
                          };

                          categoryObj.subcategories.push(subcategoryObj);

                          console.log(
                            `✅ Scraped ${uniqueProducts.length} unique products from subcategory: ${subcategoryName} (${products.length - uniqueProducts.length} duplicates skipped)`
                          );

                          // Log each unique product found in this subcategory
                          console.log(` Unique products in subcategory "${subcategoryName}":`);
                          uniqueProducts.forEach((product, idx) => {
                            console.log(
                              `  ${idx + 1}. ${product.name} (ID: ${product.id}) - ${product.price || 'No price'} - ${product.pricePerUnit || 'No unit price'}`
                            );
                          });
                        } else {
                          console.log(
                            `⚠️ No unique products found in subcategory: ${subcategoryName} (all were duplicates)`
                          );
                        }
                      } else {
                        console.log(`⚠️ No products found in subcategory: ${subcategoryName}`);
                      }

                      subcategoryCount++;
                      console.log(
                        `✅ Finished scanning subcategory: ${subcategoryName} (${subcategoryCount}/${uniqueSubcategoryElements.length})`
                      );

                      // Add delay between subcategories
                      await this.delay(1000);
                    } else {
                      console.log(
                        `⚠️ Skipping invalid subcategory: "${subcategoryName}" - ${subcategoryUrl}`
                      );
                    }
                  } catch (subcategoryError) {
                    console.error(`❌ Error processing subcategory: ${subcategoryError.message}`);
                    continue;
                  }
                }
              } else {
                console.log(`⚠️ No subcategories found in category: ${predefinedCategory.name}`);
              }

              // Add category to main category if it has subcategories
              if (categoryObj.subcategories.length > 0) {
                mainCategoryObj.categories.push(categoryObj);
                console.log(
                  `✅ Added category: ${predefinedCategory.name} with ${categoryObj.subcategories.length} subcategories`
                );
              }

              categoryCount++;
              console.log(
                `✅ Finished scanning category: ${predefinedCategory.name} (${categoryCount}/${mainCategory.categories.length})`
              );

              // Add delay between categories
              await this.delay(1000);
            } catch (categoryError) {
              console.error(`❌ Error processing category: ${categoryError.message}`);
              continue;
            }
          }

          // Add main category to categories array if it has categories
          if (mainCategoryObj.categories.length > 0) {
            categories.push(mainCategoryObj);
            console.log(
              `✅ Added main category: ${mainCategory.name} with ${mainCategoryObj.categories.length} categories`
            );
          }

          processedCount++;
          console.log(
            `✅ Finished scanning main category: ${mainCategory.name} (${processedCount}/${targetCategories.length})`
          );

          // Add delay between main categories
          await this.delay(2000);
        } catch (mainCategoryError) {
          console.error(
            `❌ Error processing main category ${mainCategory.name}: ${mainCategoryError.message}`
          );
          continue;
        }
      }

      console.log(`\n All fresh products categories scanning completed!`);
      console.log(`📊 Summary:`);
      console.log(`  - Total main categories targeted: ${targetCategories.length}`);
      console.log(`  - Successfully processed: ${processedCount}`);
      console.log(`  - Total unique products: ${Object.keys(allProducts).length}`);
      console.log(
        `  - Duplicate products skipped: ${existingProductIds.size - Object.keys(allProducts).length}`
      );

      // Save the data in the new format
      const finalData = {
        date: new Date().toISOString(),
        totalMainCategories: targetCategories.length,
        processedMainCategories: processedCount,
        targetCategories: targetCategories.map(cat => ({
          id: cat.id,
          name: cat.name,
          url: cat.url,
        })),
        categories: categories,
        products: allProducts,
      };

      // Download the data
      this.downloadData(finalData, 'carrefour-products.json');

      return {
        success: true,
        message: `Successfully scraped ${processedCount} fresh product main categories`,
        data: finalData,
      };
    } catch (error) {
      console.error('❌ Error in scrapeFreshProductsCategories:', error);
      return {
        success: false,
        message: 'Failed to scrape fresh products categories',
        error: error.message,
      };
    }
  }

  // New method: Scrape product nutrition data
  async scrapeProductNutritions() {
    try {
      console.log('🥗 Starting nutrition data scraping...');

      // Wait for the page to be fully loaded
      await this.waitForPageLoad();

      // Look for nutrition graphic content
      const nutritionContainer = document.querySelector('.nutrition__graphic-content');

      if (!nutritionContainer) {
        console.log('❌ Nutrition container not found');
        return {
          success: false,
          message: 'Nutrition container not found on this page',
        };
      }

      const nutritionData = {};

      // Extract calories
      const caloriesElement = nutritionContainer.querySelector('.nutrition-graph__kcal');
      if (caloriesElement) {
        const caloriesText = caloriesElement.textContent?.trim();
        if (caloriesText) {
          const caloriesMatch = caloriesText.match(/(\d+)\s*Kcal/);
          if (caloriesMatch) {
            nutritionData.calories = parseInt(caloriesMatch[1]);
            console.log(`🥗 Found calories: ${nutritionData.calories}`);
          }
        }
      }

      // Extract fat
      const fatElement = nutritionContainer.querySelector('.nutrition-legend__fats');
      if (fatElement) {
        const fatRightElement = fatElement.nextElementSibling;
        if (fatRightElement && fatRightElement.classList.contains('nutrition-legend__fright')) {
          const fatText = fatRightElement.textContent?.trim();
          if (fatText) {
            const fatMatch = fatText.match(/(\d+\.?\d*)\s*g/);
            if (fatMatch) {
              nutritionData.fat = parseFloat(fatMatch[1]);
              console.log(`🥗 Found fat: ${nutritionData.fat}`);
            }
          }
        }
      }

      // Extract protein
      const proteinElement = nutritionContainer.querySelector('.nutrition-legend__proteins');
      if (proteinElement) {
        const proteinRightElement = proteinElement.nextElementSibling;
        if (
          proteinRightElement &&
          proteinRightElement.classList.contains('nutrition-legend__fright')
        ) {
          const proteinText = proteinRightElement.textContent?.trim();
          if (proteinText) {
            const proteinMatch = proteinText.match(/(\d+\.?\d*)\s*g/);
            if (proteinMatch) {
              nutritionData.protein = parseFloat(proteinMatch[1]);
              console.log(`🥗 Found protein: ${nutritionData.protein}`);
            }
          }
        }
      }

      // Extract salt
      const saltElement = nutritionContainer.querySelector('.nutrition-legend__salt');
      if (saltElement) {
        const saltRightElement = saltElement.nextElementSibling;
        if (saltRightElement && saltRightElement.classList.contains('nutrition-legend__fright')) {
          const saltText = saltRightElement.textContent?.trim();
          if (saltText) {
            const saltMatch = saltText.match(/(\d+\.?\d*)\s*g/);
            if (saltMatch) {
              nutritionData.salt = parseFloat(saltMatch[1]);
              console.log(`🥗 Found salt: ${nutritionData.salt}`);
            }
          }
        }
      }

      // Extract product ID from URL
      const productId = this.extractProductIdFromUrl(window.location.href);
      if (productId) {
        nutritionData.id = productId;
        console.log(`🥗 Product ID: ${productId}`);
      }

      // Save to JSON file
      if (Object.keys(nutritionData).length > 0) {
        await this.saveNutritionData(nutritionData);
        return {
          success: true,
          message: `Nutrition data scraped: ${JSON.stringify(nutritionData)}`,
          data: nutritionData,
        };
      } else {
        return {
          success: false,
          message: 'No nutrition data found',
        };
      }
    } catch (error) {
      console.error('❌ Error scraping nutrition data:', error);
      return {
        success: false,
        message: 'Failed to scrape nutrition data',
        error: error.message,
      };
    }
  }

  // New method: Scrape products with their nutrition data
  async scrapeProductsWithNutritions() {
    try {
      console.log('🔄 Starting complete scraping (products + nutritions)...');

      // First, scrape all products like the "Scrape All (3 URLs)" functionality
      console.log('📦 Step 1: Scraping all products...');
      const productsResult = await this.scrapeFreshProductsCategories();

      if (!productsResult.success) {
        return productsResult;
      }

      const allProducts = productsResult.data.products; // Access the products from the result
      console.log(`📦 Found ${Object.keys(allProducts).length} total products to process`);

      const productsWithNutritions = [];
      let processedCount = 0;
      let nutritionFoundCount = 0;

      console.log('🥗 Step 2: Starting nutrition data extraction...');

      // Process each product to get nutrition data
      const productEntries = Object.values(allProducts);

      for (const product of productEntries) {
        try {
          processedCount++;
          console.log(
            ` Processing product ${processedCount}/${productEntries.length}: ${product.name}`
          );

          // Fetch product page content instead of navigating
          if (product.nameLink) {
            console.log(`🌐 Fetching: ${product.nameLink}`);

            try {
              const response = await fetch(product.nameLink);
              const html = await response.text();

              // Create a temporary DOM to parse the HTML
              const parser = new DOMParser();
              const doc = parser.parseFromString(html, 'text/html');

              // Extract nutrition data from the parsed document
              const nutritionData = this.extractNutritionFromDocument(doc);

              if (nutritionData && Object.keys(nutritionData).length > 0) {
                // Combine product data with nutrition data
                const productWithNutrition = {
                  ...product,
                  ...nutritionData,
                };

                productsWithNutritions.push(productWithNutrition);
                nutritionFoundCount++;
                console.log(`✅ Added nutrition data for: ${product.name}`);
              } else {
                // Add product without nutrition data
                productsWithNutritions.push({
                  ...product,
                  calories: undefined,
                  fat: undefined,
                  protein: undefined,
                  salt: undefined,
                });
                console.log(`⚠️ No nutrition data found for: ${product.name}`);
              }

              // Small delay between requests
              await this.delay(500);
            } catch (fetchError) {
              console.error(`❌ Error fetching ${product.nameLink}:`, fetchError);
              // Add product without nutrition data
              productsWithNutritions.push({
                ...product,
                calories: undefined,
                fat: undefined,
                protein: undefined,
                salt: undefined,
              });
            }
          }
        } catch (productError) {
          console.error(`❌ Error processing product ${product.name}:`, productError);
          // Add product without nutrition data
          productsWithNutritions.push({
            ...product,
            calories: undefined,
            fat: undefined,
            protein: undefined,
            salt: undefined,
          });
        }
      }

      console.log('💾 Step 3: Saving combined data...');
      // Save combined data to file
      await this.saveProductsWithNutritions(productsWithNutritions);

      return {
        success: true,
        message: `Complete scraping finished! Processed ${processedCount} products, found nutrition data for ${nutritionFoundCount} products`,
        data: productsWithNutritions,
      };
    } catch (error) {
      console.error('❌ Error in complete scraping:', error);
      return {
        success: false,
        message: 'Failed to complete scraping',
        error: error.message,
      };
    }
  }

  // New method: Scrape only prices from the same 3 URLs
  async scrapePricesOnly() {
    try {
      console.log('💰 Starting price-only scraping...');

      // Define the same target categories as scrapeFreshProductsCategories
      const targetCategories = [
        {
          id: 'cat20002',
          name: 'Productos frescos',
          url: 'https://www.carrefour.es/supermercado/productos-frescos/cat20002/c',
          categories: [
            {
              id: 'productos-frescos_carnicera',
              name: 'Carnicería',
            },
            {
              id: 'productos-frescos_pescadera',
              name: 'Pescadería',
            },
            {
              id: 'productos-frescos_frutas',
              name: 'Frutas',
            },
            {
              id: 'productos-frescos_verduras_y_hortalizas',
              name: 'Verduras y hortalizas',
            },
            {
              id: 'productos-frescos_charcuteria',
              name: 'Charcutería',
            },
            {
              id: 'productos-frescos_quesos',
              name: 'Quesos',
            },
            {
              id: 'productos-frescos_panaderia_tradicional',
              name: 'Panadería Tradicional',
            },
            {
              id: 'productos-frescos_charcuteria_y_quesos_al_corte',
              name: 'Charcutería y Quesos al Corte',
            },
            {
              id: 'productos-frescos_sushi_del_dia',
              name: 'Sushi del Día',
            },
            {
              id: 'productos-frescos_platos_preparados_cocinados',
              name: 'Platos Preparados Cocinados',
            },
          ],
        },
        {
          id: 'cat20001',
          name: 'La despensa',
          url: 'https://www.carrefour.es/supermercado/la-despensa/cat20001/c',
          categories: [
            {
              id: 'la-despensa_alimentacion',
              name: 'Alimentación',
            },
            {
              id: 'la-despensa_lacteos',
              name: 'Lácteos',
            },
            {
              id: 'la-despensa_desayuno',
              name: 'Desayuno',
            },
            {
              id: 'la-despensa_yogures_y_postres',
              name: 'Yogures y Postres',
            },
            {
              id: 'la-despensa_dulce',
              name: 'Dulce',
            },
            {
              id: 'la-despensa_panaderia_bolleria_y_pasteleria',
              name: 'Panaderia, Bollería y Pastelería',
            },
            {
              id: 'la-despensa_conservas_sopas_y_precocinados',
              name: 'Conservas, Sopas y Precocinados',
            },
            {
              id: 'la-despensa_aperitivos',
              name: 'Aperitivos',
            },
            {
              id: 'la-despensa_huevos',
              name: 'Huevos',
            },
          ],
        },
        {
          id: 'cat20003',
          name: 'Bebidas',
          url: 'https://www.carrefour.es/supermercado/bebidas/cat20003/c',
          categories: [
            {
              id: 'bebidas_cerveza',
              name: 'Cerveza',
            },
            {
              id: 'bebidas_bodega',
              name: 'Bodega',
            },
            {
              id: 'bebidas_refresco',
              name: 'Refrescos',
            },
            {
              id: 'bebidas_agua_y_zumos',
              name: 'Aguas y Zumos',
            },
            {
              id: 'bebidas_alcoholes',
              name: 'Alcoholes',
            },
            {
              id: 'bebidas_cava_y_champagne',
              name: 'Cava y Champagne',
            },
            {
              id: 'bebidas_licores_y_cremas',
              name: 'Licores y Cremas',
            },
            {
              id: 'bebidas_sidra',
              name: 'Sidra',
            },
          ],
        },
      ];

      console.log(`💰 Targeting ${targetCategories.length} categories for price scraping:`);
      targetCategories.forEach((cat, index) => {
        console.log(`  ${index + 1}. ${cat.name} - ${cat.url}`);
      });

      const allPrices = {};
      let processedCount = 0;
      const currentDate = new Date().toISOString();

      // Global tracking sets to avoid duplicates
      const processedUrls = new Set();
      const existingProductIds = new Set();

      // Process each target category
      for (let i = 0; i < targetCategories.length; i++) {
        const mainCategory = targetCategories[i];

        try {
          if (processedUrls.has(mainCategory.url)) {
            console.log(`⏭️ Skipping already processed main category: ${mainCategory.name}`);
            continue;
          }

          console.log(
            `\n [${i + 1}/${targetCategories.length}] Processing main category: ${mainCategory.name}`
          );
          console.log(`📍 URL: ${mainCategory.url}`);

          processedUrls.add(mainCategory.url);

          // Fetch main category page
          console.log(`📡 Fetching main category page...`);
          const response = await fetch(mainCategory.url);

          if (!response.ok) {
            console.error(`❌ HTTP error! status: ${response.status} for ${mainCategory.url}`);
            continue;
          }

          const html = await response.text();
          console.log(
            `✅ Successfully fetched ${html.length} characters from ${mainCategory.name}`
          );

          const parser = new DOMParser();
          const doc = parser.parseFromString(html, 'text/html');

          // Find subcategories
          const subcategoryElements = doc.querySelectorAll('.nav-second-level-categories a');

          console.log(
            `🔍 Found ${subcategoryElements.length} subcategory elements for ${mainCategory.name}`
          );

          // Process only predefined categories
          for (const predefinedCategory of mainCategory.categories) {
            try {
              console.log(`🔄 Processing predefined category: ${predefinedCategory.name}`);

              // Find matching subcategory element
              let subcategoryElement = null;
              for (const element of subcategoryElements) {
                const subcategoryName = element.textContent?.trim();
                const subcategoryTitle = element
                  .closest('.nav-second-level-categories__slide')
                  ?.getAttribute('title');

                if (
                  subcategoryName === predefinedCategory.name ||
                  subcategoryTitle === predefinedCategory.name
                ) {
                  subcategoryElement = element;
                  break;
                }
              }

              if (!subcategoryElement) {
                console.log(
                  `⚠️ Could not find subcategory element for: ${predefinedCategory.name}`
                );
                continue;
              }

              const categoryUrl = subcategoryElement.href;
              console.log(`📍 Category URL: ${categoryUrl}`);

              // Fetch category page
              const categoryResponse = await fetch(categoryUrl);
              if (!categoryResponse.ok) {
                console.error(
                  `❌ HTTP error! status: ${categoryResponse.status} for category ${predefinedCategory.name}`
                );
                continue;
              }

              const categoryHtml = await categoryResponse.text();
              const categoryDoc = parser.parseFromString(categoryHtml, 'text/html');

              // Find subcategories on category page
              const categorySubcategoryElements = categoryDoc.querySelectorAll(
                '.nav-second-level-categories a'
              );

              console.log(
                `🔍 Found ${categorySubcategoryElements.length} subcategory elements for category: ${predefinedCategory.name}`
              );

              // Process unique subcategories
              const uniqueSubcategoryElements = [];
              const seenSubcategoryUrls = new Set();

              categorySubcategoryElements.forEach(element => {
                const url = element.href;
                const name = element.textContent?.trim();

                if (seenSubcategoryUrls.has(url) || processedUrls.has(url)) {
                  console.log(`⏭️ Skipping duplicate subcategory: ${name} (URL: ${url})`);
                  return;
                }

                seenSubcategoryUrls.add(url);
                uniqueSubcategoryElements.push(element);
              });

              console.log(`📂 Processing ${uniqueSubcategoryElements.length} unique subcategories`);

              // Process each unique subcategory
              for (const subcategoryElement of uniqueSubcategoryElements) {
                try {
                  const subcategoryName = subcategoryElement.textContent?.trim();
                  const subcategoryUrl = subcategoryElement.href;

                  if (processedUrls.has(subcategoryUrl)) {
                    console.log(`⏭️ Skipping already processed subcategory: ${subcategoryName}`);
                    continue;
                  }

                  if (subcategoryName && subcategoryName.includes('Ofertas en')) {
                    console.log(`⏭️ Skipping "Ofertas en" subcategory: ${subcategoryName}`);
                    continue;
                  }

                  if (
                    subcategoryName &&
                    subcategoryUrl &&
                    subcategoryUrl.includes('carrefour.es')
                  ) {
                    console.log(
                      `🔄 Processing subcategory: ${subcategoryName} (URL: ${subcategoryUrl})`
                    );

                    processedUrls.add(subcategoryUrl);

                    // Fetch subcategory page
                    const subcategoryResponse = await fetch(subcategoryUrl);
                    if (!subcategoryResponse.ok) {
                      console.error(
                        `❌ HTTP error! status: ${subcategoryResponse.status} for subcategory ${subcategoryName}`
                      );
                      continue;
                    }

                    const subcategoryHtml = await subcategoryResponse.text();
                    const subcategoryDoc = parser.parseFromString(subcategoryHtml, 'text/html');

                    // Extract only prices from subcategory page
                    const prices = this.extractPricesFromHTML(subcategoryDoc);

                    if (prices.length > 0) {
                      // Filter out duplicate products
                      const uniquePrices = [];

                      prices.forEach(priceData => {
                        const productId = priceData.productId;

                        if (existingProductIds.has(productId)) {
                          console.log(`⏭️ Skipping duplicate product (ID: ${productId})`);
                          return;
                        }

                        existingProductIds.add(productId);
                        uniquePrices.push(priceData);
                      });

                      if (uniquePrices.length > 0) {
                        console.log(
                          `💰 Found ${uniquePrices.length} unique products with prices in ${subcategoryName}`
                        );

                        // Add prices to allPrices - only price, pricePerUnit, and date
                        uniquePrices.forEach(priceData => {
                          allPrices[priceData.productId] = {
                            price: priceData.price,
                            pricePerUnit: priceData.pricePerUnit,
                            date: currentDate,
                          };
                        });

                        processedCount += uniquePrices.length;
                      }
                    }
                  }
                } catch (subcategoryError) {
                  console.error(`❌ Error processing subcategory: ${subcategoryError}`);
                }
              }
            } catch (categoryError) {
              console.error(
                `❌ Error processing category ${predefinedCategory.name}:`,
                categoryError
              );
            }
          }
        } catch (mainCategoryError) {
          console.error(
            `❌ Error processing main category ${mainCategory.name}:`,
            mainCategoryError
          );
        }
      }

      console.log(`💰 Price scraping completed! Found ${processedCount} products with prices`);

      // Save prices to file
      const pricesData = {
        date: currentDate,
        totalProducts: processedCount,
        prices: allPrices,
      };

      this.downloadData(pricesData, 'carrefour_prices.json');

      return {
        success: true,
        message: `💰 Price scraping completed! Found ${processedCount} products with prices. File saved as carrefour_prices.json`,
        data: pricesData,
      };
    } catch (error) {
      console.error('❌ Error in scrapePricesOnly:', error);
      return {
        success: false,
        message: `Error: ${error.message}`,
      };
    }
  }

  // Helper method to extract only prices from HTML
  extractPricesFromHTML(doc) {
    const prices = [];

    const productListContainer = doc.querySelector('.product-card-list');

    if (!productListContainer) {
      console.log('📄 No product-card-list container found in HTML');
      return prices;
    }

    const productElements = productListContainer.querySelectorAll('.product-card');

    console.log(`🔍 Found ${productElements.length} product cards for price extraction`);

    productElements.forEach((element, index) => {
      try {
        // Extract only price-related data
        const priceElement = element.querySelector('.product-card__price');
        const price = priceElement?.textContent?.trim();

        const pricePerUnitElement = element.querySelector('.product-card__price-per-unit');
        const pricePerUnit = pricePerUnitElement?.textContent?.trim();

        const nameLinkElement = element.querySelector('.product-card__title-link');
        const nameLink = nameLinkElement?.href;

        if (price && nameLink) {
          const productId = this.extractProductIdFromUrl(nameLink) || `prod_${index}`;

          prices.push({
            productId,
            price,
            pricePerUnit,
            date: new Date().toISOString(),
          });
        } else {
          console.log(`⚠️ Product ${index + 1} missing price, skipping`);
        }
      } catch (productError) {
        console.error('❌ Error processing product element for price:', productError);
      }
    });

    console.log(`💰 Extracted ${prices.length} prices from HTML`);
    return prices;
  }

  // Helper method to extract nutrition data from a document
  extractNutritionFromDocument(doc) {
    try {
      const nutritionData = {};

      // Look for nutrition graphic content
      const nutritionContainer = doc.querySelector('.nutrition__graphic-content');

      if (!nutritionContainer) {
        return null;
      }

      // Extract calories
      const caloriesElement = nutritionContainer.querySelector('.nutrition-graph__kcal');
      if (caloriesElement) {
        const caloriesText = caloriesElement.textContent?.trim();
        if (caloriesText) {
          const caloriesMatch = caloriesText.match(/(\d+)\s*Kcal/);
          if (caloriesMatch) {
            nutritionData.calories = parseInt(caloriesMatch[1]);
            console.log(`🥗 Found calories: ${nutritionData.calories}`);
          }
        }
      }

      // Extract fat
      const fatElement = nutritionContainer.querySelector('.nutrition-legend__fats');
      if (fatElement) {
        const fatRightElement = fatElement.nextElementSibling;
        if (fatRightElement && fatRightElement.classList.contains('nutrition-legend__fright')) {
          const fatText = fatRightElement.textContent?.trim();
          if (fatText) {
            const fatMatch = fatText.match(/(\d+\.?\d*)\s*g/);
            if (fatMatch) {
              nutritionData.fat = parseFloat(fatMatch[1]);
              console.log(`🥗 Found fat: ${nutritionData.fat}`);
            }
          }
        }
      }

      // Extract protein
      const proteinElement = nutritionContainer.querySelector('.nutrition-legend__proteins');
      if (proteinElement) {
        const proteinRightElement = proteinElement.nextElementSibling;
        if (
          proteinRightElement &&
          proteinRightElement.classList.contains('nutrition-legend__fright')
        ) {
          const proteinText = proteinRightElement.textContent?.trim();
          if (proteinText) {
            const proteinMatch = proteinText.match(/(\d+\.?\d*)\s*g/);
            if (proteinMatch) {
              nutritionData.protein = parseFloat(proteinMatch[1]);
              console.log(`🥗 Found protein: ${nutritionData.protein}`);
            }
          }
        }
      }

      // Extract salt
      const saltElement = nutritionContainer.querySelector('.nutrition-legend__salt');
      if (saltElement) {
        const saltRightElement = saltElement.nextElementSibling;
        if (saltRightElement && saltRightElement.classList.contains('nutrition-legend__fright')) {
          const saltText = saltRightElement.textContent?.trim();
          if (saltText) {
            const saltMatch = saltText.match(/(\d+\.?\d*)\s*g/);
            if (saltMatch) {
              nutritionData.salt = parseFloat(saltMatch[1]);
              console.log(`🥗 Found salt: ${nutritionData.salt}`);
            }
          }
        }
      }

      return nutritionData;
    } catch (error) {
      console.error('❌ Error extracting nutrition from document:', error);
      return null;
    }
  }

  // Helper method to save products with nutritions data
  async saveProductsWithNutritions(productsWithNutritions) {
    try {
      const filename = 'carrefour-products-nutritions.json';

      // Transform data to match the required structure
      const transformedData = productsWithNutritions.map(product => ({
        id: product.id || this.extractProductIdFromUrl(product.nameLink),
        url: product.nameLink,
        calories: product.calories,
        fat: product.fat,
        protein: product.protein,
        salt: product.salt,
        timestamp: new Date().toISOString(),
        // Additional product info
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
      }));

      // Download the data as JSON file
      this.downloadData(transformedData, filename);

      console.log(`💾 Products with nutritions saved to file: ${filename}`);
      console.log(`📊 Total products processed: ${transformedData.length}`);
    } catch (error) {
      console.error('❌ Error saving products with nutritions:', error);
    }
  }

  // Helper method to extract product ID from URL
  extractProductIdFromUrl(url) {
    try {
      // Extract product ID from URL like:
      // https://www.carrefour.es/supermercado/leche-semidesnatada-carrefour-brik-1-l/R-521007071/p
      // Should return: "leche-semidesnatada-carrefour-brik-1-l"

      const match = url.match(/\/supermercado\/([^\/]+)\/[^\/]+\//);
      if (match && match[1]) {
        return match[1];
      }

      return null;
    } catch (error) {
      console.error('❌ Error extracting product ID from URL:', error);
      return null;
    }
  }

  // Helper method to save nutrition data to JSON file with ID-based storage
  async saveNutritionData(nutritionData) {
    try {
      const filename = 'carrefour-products-nutritions.json';

      // Create the nutrition entry matching the exact structure
      const nutritionEntry = {
        id: nutritionData.id,
        url: window.location.href,
        calories: nutritionData.calories,
        fat: nutritionData.fat,
        protein: nutritionData.protein,
        salt: nutritionData.salt,
        timestamp: new Date().toISOString(),
      };

      // Try to load existing data from localStorage or create new array
      let existingData = [];
      try {
        const existingDataString = localStorage.getItem('carrefour-nutritions-data');
        if (existingDataString) {
          existingData = JSON.parse(existingDataString);
        }
      } catch (error) {
        console.log('📄 No existing nutrition data found, starting fresh');
      }

      // Check if product with this ID already exists
      const existingIndex = existingData.findIndex(item => item.id === nutritionData.id);

      if (existingIndex !== -1) {
        // Update existing entry
        console.log(`🔄 Updating existing nutrition data for ID: ${nutritionData.id}`);
        existingData[existingIndex] = {
          ...existingData[existingIndex],
          ...nutritionEntry,
          timestamp: new Date().toISOString(), // Update timestamp
        };
      } else {
        // Add new entry
        console.log(`➕ Adding new nutrition data for ID: ${nutritionData.id}`);
        existingData.push(nutritionEntry);
      }

      // Save updated data to localStorage
      localStorage.setItem('carrefour-nutritions-data', JSON.stringify(existingData, null, 2));

      // Download the updated data as JSON file
      this.downloadData(existingData, filename);

      console.log(`💾 Nutrition data saved to file. Total entries: ${existingData.length}`);
    } catch (error) {
      console.error('❌ Error saving nutrition data:', error);
    }
  }

  // Helper method to extract products from HTML
  extractProductsFromHTML(doc) {
    const products = [];

    // Look for the product list container first
    const productListContainer = doc.querySelector('.product-card-list');

    if (!productListContainer) {
      console.log('📄 No product-card-list container found in HTML');
      return products;
    }

    // Look for product elements with the correct class
    const productElements = productListContainer.querySelectorAll('.product-card');

    console.log(`🔍 Found ${productElements.length} product cards`);

    productElements.forEach((element, index) => {
      try {
        // 1. Image URL from product-card__media-link <a href
        const imageLinkElement = element.querySelector('.product-card__media-link');
        const imageElement = imageLinkElement?.querySelector('img');
        const imageUrl = imageElement?.src;

        // 2. Price from product-card__price children
        const priceElement = element.querySelector('.product-card__price');
        const price = priceElement?.textContent?.trim();

        // 3. Price per unit from product-card__price-per-unit children
        const pricePerUnitElement = element.querySelector('.product-card__price-per-unit');
        const pricePerUnit = pricePerUnitElement?.textContent?.trim();

        // 4. Name from product-card__title-link children
        const nameElement = element.querySelector('.product-card__title-link');
        const name = nameElement?.textContent?.trim();

        // 5. Name link from product-card__title-link <a href
        const nameLinkElement = element.querySelector('.product-card__title-link');
        const nameLink = nameLinkElement?.href;

        if (name) {
          // Extract product ID from nameLink instead of using index
          const productId = this.extractProductIdFromUrl(nameLink) || `prod_${index}`;

          products.push({
            id: productId,
            name,
            price,
            pricePerUnit,
            imageUrl,
            nameLink,
            date: new Date().toISOString(),
          });
          console.log(`✅ Scraped product: ${name} (ID: ${productId})`);
        } else {
          console.log(`⚠️ Product ${index + 1} has no name, skipping`);
        }
      } catch (productError) {
        console.error('❌ Error processing product element:', productError);
      }
    });

    console.log(`📄 Extracted ${products.length} products from HTML`);
    return products;
  }

  // Helper method to generate ID from name
  generateIdFromName(name) {
    if (!name) return 'unknown';

    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim();
  }

  // Helper methods
  async waitForPageLoad() {
    return new Promise(resolve => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve);
      }
    });
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  downloadData(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Initialize scraper
const scraper = new CarrefourScraper();
console.log('🚀 Content script loaded and scraper initialized');

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Message received:', request.action);
  console.log('📨 Full request:', request);

  if (request.action === 'test') {
    console.log('🧪 Test message received');
    sendResponse({
      success: true,
      message: 'Content script is working!',
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  if (request.action === 'scrapeCategories') {
    console.log('📂 Scraping categories...');
    scraper.scrapeCategories().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapeCurrentPage') {
    console.log('📄 Scraping current page...');
    scraper.scrapeCurrentPageProducts().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapeAllCategoriesWithoutNavigation') {
    console.log('🚀 Starting category scraping without navigation...');
    scraper.scrapeAllCategoriesWithoutNavigation().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapeFreshProducts') {
    console.log('🥬 Starting fresh products scraping...');
    scraper.scrapeFreshProductsCategories().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapeProductNutritions') {
    console.log('🥗 Starting nutrition data scraping...');
    scraper.scrapeProductNutritions().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapeProductsWithNutritions') {
    console.log('🔄 Starting complete scraping (products + nutritions)...');
    scraper.scrapeProductsWithNutritions().then(sendResponse);
    return true;
  }

  if (request.action === 'scrapePricesOnly') {
    console.log('💰 Starting price-only scraping...');
    scraper.scrapePricesOnly().then(sendResponse);
    return true;
  }

  console.log('❌ Unknown action:', request.action);
  sendResponse({ success: false, message: 'Unknown action' });
});

console.log('🎧 Message listener attached');

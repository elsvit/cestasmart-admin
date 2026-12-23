const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');

class CarrefourBrowserScraper {
  constructor() {
    this.browser = null;
    this.page = null;
    this.data = {
      categories: [],
      products: [],
      date: new Date().toISOString(),
    };
  }

  async init() {
    console.log('🚀 Starting browser...');
    this.browser = await puppeteer.launch({
      headless: false, // Set to true for production
      defaultViewport: { width: 1920, height: 1080 },
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
      ],
    });

    this.page = await this.browser.newPage();

    // Set user agent
    await this.page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Set viewport
    await this.page.setViewport({ width: 1920, height: 1080 });

    console.log('✅ Browser initialized');
  }

  async scrapeCategories() {
    console.log('📂 Scraping categories...');

    try {
      await this.page.goto(
        'https://www.carrefour.es/supermercado/la-despensa/cat20001/c',
        {
          waitUntil: 'networkidle2',
          timeout: 30000,
        }
      );

      // Wait for categories to load
      await this.page.waitForSelector('.nav-second-level-categories', {
        timeout: 10000,
      });

      const categories = await this.page.evaluate(() => {
        const categoryElements = document.querySelectorAll(
          '.nav-second-level-categories__slide'
        );
        const categories = [];

        categoryElements.forEach(slide => {
          const linkElement = slide.querySelector('a');
          const textElement = slide.querySelector(
            '.nav-second-level-categories__text'
          );

          if (linkElement && textElement) {
            const id = linkElement.getAttribute('id') || '';
            const url = linkElement.getAttribute('href') || '';
            const name = textElement.textContent?.trim() || '';
            const title = slide.getAttribute('title') || name;

            categories.push({
              id,
              name,
              url,
              title,
            });
          }
        });

        return categories;
      });

      this.data.categories = categories;
      console.log(`✅ Found ${categories.length} categories`);
      return categories;
    } catch (error) {
      console.error('❌ Error scraping categories:', error);
      throw error;
    }
  }

  async scrapeProductsFromCategory(category) {
    console.log(`🔍 Scraping products from category: ${category.name}`);

    try {
      const fullUrl = `https://www.carrefour.es${category.url}`;
      await this.page.goto(fullUrl, {
        waitUntil: 'networkidle2',
        timeout: 30000,
      });

      // Wait for products to load
      await this.page.waitForSelector('.product-card-list', { timeout: 10000 });

      // Scroll to load more products (if lazy loading)
      await this.autoScroll();

      const products = await this.page.evaluate(categoryInfo => {
        const productElements = document.querySelectorAll('.product-card');
        const products = [];

        productElements.forEach(card => {
          try {
            // Extract product name
            const titleElement = card.querySelector('.product-card__title a');
            const name = titleElement?.textContent?.trim() || '';
            const productUrl = titleElement?.getAttribute('href') || '';

            // Extract product image
            const imageElement = card.querySelector(
              '.product-card__media-link img'
            );
            const imageUrl =
              imageElement?.getAttribute('src') ||
              imageElement?.getAttribute('data-src') ||
              '';

            // Extract price information
            const infoContainer = card.querySelector(
              '.product-card__info-container'
            );
            let price = '';
            let pricePerUnit = '';

            if (infoContainer) {
              const priceText = infoContainer.textContent?.trim() || '';
              const priceMatch = priceText.match(/(\d+[.,]\d+)\s*€/);
              price = priceMatch ? priceMatch[0] : '';

              const pricePerUnitElement = card.querySelector(
                '.product-card__price-per-unit'
              );
              pricePerUnit = pricePerUnitElement?.textContent?.trim() || '';
            }

            // Extract brand
            const brandElement = card.querySelector('.product-card__brand');
            const brand = brandElement?.textContent?.trim() || '';

            // Extract size information
            const sizeElement = card.querySelector('.product-card__size');
            const size = sizeElement?.textContent?.trim() || '';

            if (name && price) {
              products.push({
                id: `carrefour-${Date.now()}-${Math.random()
                  .toString(36)
                  .substr(2, 9)}`,
                name,
                price,
                pricePerUnit,
                imageUrl,
                productUrl,
                brand,
                size,
                category: categoryInfo.name,
                categoryId: categoryInfo.id,
                categoryUrl: categoryInfo.url,
              });
            }
          } catch (error) {
            console.error('Error parsing product card:', error);
          }
        });

        return products;
      }, category);

      console.log(`✅ Found ${products.length} products in ${category.name}`);

      // Add products to main data
      this.data.products.push(...products);

      return products;
    } catch (error) {
      console.error(`❌ Error scraping products from ${category.name}:`, error);
      return [];
    }
  }

  async autoScroll() {
    console.log('📜 Auto-scrolling to load all products...');

    await this.page.evaluate(async () => {
      await new Promise(resolve => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
  }

  // Helper function to add delay
  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async scrapeAllProducts() {
    console.log('🚀 Starting full Carrefour scraping...');

    try {
      await this.init();

      // First, get all categories
      const categories = await this.scrapeCategories();

      // Then scrape products from each category with 1-second delay
      for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        console.log(
          `\n📦 Processing category ${i + 1}/${categories.length}: ${category.name}`
        );

        await this.scrapeProductsFromCategory(category);

        // Add 1-second delay between categories (except for the last one)
        if (i < categories.length - 1) {
          console.log('⏳ Waiting 1 second before next category...');
          await this.delay(1000); // 1 second delay
        }
      }

      // Save the data
      await this.saveData();

      console.log(`\n✅ Scraping completed!`);
      console.log(`📊 Total categories: ${this.data.categories.length}`);
      console.log(`🛍️ Total products: ${this.data.products.length}`);

      return this.data;
    } catch (error) {
      console.error('❌ Error during scraping:', error);
      throw error;
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
    }
  }

  async saveData() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `carrefour-data-${timestamp}.json`;
    const filepath = path.join(__dirname, 'data', filename);

    // Ensure data directory exists
    const dataDir = path.join(__dirname, 'data');
    try {
      await fs.mkdir(dataDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }

    // Save the data
    await fs.writeFile(filepath, JSON.stringify(this.data, null, 2));
    console.log(`💾 Data saved to: ${filepath}`);

    // Also save a latest version
    const latestFilepath = path.join(dataDir, 'carrefour-data-latest.json');
    await fs.writeFile(latestFilepath, JSON.stringify(this.data, null, 2));
    console.log(`💾 Latest data saved to: ${latestFilepath}`);
  }
}

// CLI usage
if (require.main === module) {
  const scraper = new CarrefourBrowserScraper();
  scraper
    .scrapeAllProducts()
    .then(() => {
      console.log('✅ Scraping completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Scraping failed:', error);
      process.exit(1);
    });
}

module.exports = CarrefourBrowserScraper;

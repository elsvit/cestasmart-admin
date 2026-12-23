import BaseApi from './BaseApi';
import { Lang } from '~/types';

export interface CarrefourProduct {
  id?: string;
  name: string;
  price: string;
  pricePerUnit?: string;
  imageUrl: string;
  productUrl: string;
  category?: string;
  brand?: string;
  sizeFormat?: string;
  size?: string;
  udSizeFormat?: string;
  udSize?: string;
  description?: string;
  packaging?: string;
  thumbnail?: string;
  image?: string;
  protein?: number;
  fat?: number;
  carbohydrates?: number;
  calories?: number;
  caloriesPer100g?: number;
  salt?: number;
  sugar?: number;
  fiber?: number;
  saturatedFat?: number;
  monounsaturatedFat?: number;
  polyunsaturatedFat?: number;
  cholesterol?: number;
  sodium?: number;
  vitamins?: string[];
  minerals?: string[];
  allergens?: string[];
  storageConditions?: string;
}

export interface CarrefourCategory {
  id: string;
  name: string;
  url: string;
  title: string;
}

export default class CarrefourApi {
  constructor(baseApi: BaseApi) {
    this.baseApi = baseApi;
  }

  public baseApi: BaseApi;

  /**
   * Get categories from scraped data (if available) or scrape live
   */
  public scrapeCategories = async (): Promise<CarrefourCategory[]> => {
    try {
      // First, try to get from scraped data
      const scrapedData = await this.getScrapedData();

      if (scrapedData && scrapedData.categories && scrapedData.categories.length > 0) {
        return scrapedData.categories;
      }

      // Fallback to live scraping
      return await this.scrapeCategoriesLive();
    } catch (error) {
      console.error('❌ Error getting categories:', error);
      throw error;
    }
  };

  /**
   * Get scraped data from the server
   */
  private getScrapedData = async (): Promise<any> => {
    try {
      const response = await fetch('http://localhost:3002/data/latest');
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  /**
   * Trigger browser scraping via API
   */
  public triggerScraping = async (): Promise<any> => {
    try {
      const response = await fetch('http://localhost:3002/scrape');
      return await response.json();
    } catch (error) {
      console.error('❌ Error triggering scraping:', error);
      throw error;
    }
  };

  /**
   * Live scraping fallback (original method)
   */
  private scrapeCategoriesLive = async (): Promise<CarrefourCategory[]> => {
    try {
      // Use the separate Carrefour proxy server on port 3002
      const response = await fetch('http://localhost:3002/supermercado/la-despensa/cat20001/c', {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
          Referer: 'https://www.carrefour.es/',
          Origin: 'https://www.carrefour.es',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Carrefour error response:', errorText.substring(0, 1000));
        throw new Error(
          `HTTP error! status: ${response.status}, body: ${errorText.substring(0, 200)}`
        );
      }

      const html = await response.text();
      // Check for JavaScript requirement
      if (html.includes('You need to enable JavaScript')) {
        throw new Error('Carrefour is blocking requests with JavaScript requirement');
      }

      // Check if we got valid HTML
      if (!html.includes('<html') && !html.includes('<!DOCTYPE')) {
        throw new Error('Response is not valid HTML');
      }

      const categories = this.parseCategoriesFromHTML(html);
      return categories;
    } catch (error) {
      console.error('❌ Error scraping Carrefour categories:', error);
      throw error;
    }
  };

  /**
   * Scrapes products from a specific Carrefour category
   */
  public scrapeProductsFromCategory = async (categoryUrl: string): Promise<CarrefourProduct[]> => {
    try {
      // Use the separate Carrefour proxy server on port 3002
      const response = await fetch(`http://localhost:3002${categoryUrl}`, {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();

      const products = this.parseProductsFromHTML(html);

      return products;
    } catch (error) {
      console.error('❌ Error scraping Carrefour products:', error);
      throw error;
    }
  };

  /**
   * Parses category information from Carrefour HTML
   */
  private parseCategoriesFromHTML = (html: string): CarrefourCategory[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const categories: CarrefourCategory[] = [];

    // Find the nav-second-level-categories container
    const categoryContainer = doc.querySelector('.nav-second-level-categories');
    if (!categoryContainer) {
      console.warn('Carrefour category container not found');
      return categories;
    }

    // Find all category slides
    const categorySlides = categoryContainer.querySelectorAll(
      '.nav-second-level-categories__slide'
    );

    categorySlides.forEach(slide => {
      const linkElement = slide.querySelector('a');
      const textElement = slide.querySelector('.nav-second-level-categories__text');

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
  };

  /**
   * Parses product information from Carrefour HTML
   */
  private parseProductsFromHTML = (html: string): CarrefourProduct[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const products: CarrefourProduct[] = [];

    // Find the product card list container
    const productListContainer = doc.querySelector('.product-card-list');
    if (!productListContainer) {
      console.warn('Carrefour product list container not found');
      return products;
    }

    // Find all product cards
    const productCards = productListContainer.querySelectorAll('.product-card');

    productCards.forEach(card => {
      try {
        // Extract product name
        const titleElement = card.querySelector('.product-card__title a');
        const name = titleElement?.textContent?.trim() || '';
        const productUrl = titleElement?.getAttribute('href') || '';

        // Extract product image
        const imageElement = card.querySelector('.product-card__media-link');
        const imageUrl = imageElement?.getAttribute('href') || '';

        // Extract price information
        const infoContainer = card.querySelector('.product-card__info-container');
        let price = '';
        let pricePerUnit = '';

        if (infoContainer) {
          // Get main price (remove price per unit text)
          const priceText = infoContainer.textContent?.trim() || '';
          const priceMatch = priceText.match(/(\d+[.,]\d+)\s*€/);
          price = priceMatch ? priceMatch[0] : '';

          // Get price per unit
          const pricePerUnitElement = card.querySelector('.product-card__price-per-unit');
          pricePerUnit = pricePerUnitElement?.textContent?.trim() || '';
        }

        // Extract brand (if available)
        const brandElement = card.querySelector('.product-card__brand');
        const brand = brandElement?.textContent?.trim() || '';

        // Extract size information (if available)
        const sizeElement = card.querySelector('.product-card__size');
        const size = sizeElement?.textContent?.trim() || '';

        if (name && price) {
          products.push({
            name,
            price,
            pricePerUnit,
            imageUrl,
            productUrl,
            brand,
            size,
          });
        }
      } catch (error) {
        console.error('Error parsing Carrefour product card:', error);
      }
    });

    return products;
  };

  /**
   * Scrapes all products from all Carrefour categories
   */
  public scrapeAllProducts = async (): Promise<
    { category: CarrefourCategory; products: CarrefourProduct[] }[]
  > => {
    try {
      const categories = await this.scrapeCategories();
      const results = [];

      for (const category of categories) {
        try {
          const products = await this.scrapeProductsFromCategory(category.url);
          results.push({ category, products });

          // Add a small delay to be respectful to the server
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          console.error(`❌ Error scraping category ${category.name}:`, error);
          results.push({ category, products: [] });
        }
      }
      return results;
    } catch (error) {
      console.error('💥 Exception in scrapeAllProducts:', error);
      throw error;
    }
  };

  /**
   * Scrapes products from a specific category by ID
   */
  public scrapeProductsByCategoryId = async (categoryId: string): Promise<CarrefourProduct[]> => {
    try {
      const categoryUrl = `/supermercado/la-despensa/${categoryId}/c`;
      return await this.scrapeProductsFromCategory(categoryUrl);
    } catch (error) {
      console.error(`❌ Error scraping Carrefour products for category ${categoryId}:`, error);
      throw error;
    }
  };

  /**
   * Legacy API methods for compatibility (similar to MercadonaApi)
   */
  public getCategories = (lang: Lang): Promise<any> => this.scrapeCategories();

  public getProducts = (lang: Lang, categoryId: number): Promise<any> =>
    this.scrapeProductsByCategoryId(categoryId.toString());

  public getProduct = (lang: Lang, productId: number): Promise<any> =>
    Promise.resolve({
      id: productId,
      message: 'Individual product scraping not implemented yet',
    });
}

export interface CarrefourProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
  description?: string;
}

export interface ScrapingResult {
  success: boolean;
  data: CarrefourProduct[];
  error?: string;
}

export interface ExtensionMessage {
  type: 'START_SCRAPING' | 'STOP_SCRAPING' | 'SCRAPING_RESULT';
  payload?: any;
} 
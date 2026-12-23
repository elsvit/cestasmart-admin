// Add proper TypeScript types
interface CarrefourProduct {
  name: string;
  price: number;
  // Add other properties as needed
}

// Your existing content script logic with proper typing
const scrapeCarrefourData = (): CarrefourProduct[] => {
  // Your scraping logic here
  return [];
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Your initialization logic
}); 
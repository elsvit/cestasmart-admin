// Popup logic for Carrefour Data Scraper
document.addEventListener('DOMContentLoaded', function () {
  console.log('🔧 Popup loaded');

  // Get UI elements
  const injectButton = document.getElementById('injectButton');
  const scrapeButton = document.getElementById('scrapeButton');
  const scrapeNutritionButton = document.getElementById('scrapeNutritionButton'); // scrape 1 product with nutritions only {calories, fat, protein, salt}
  const scrapeProductsWithNutritionsButton = document.getElementById(
    'scrapeProductsWithNutritionsButton'
  ); // scrape all products with nutritions {name, price, pricePerUnit, imageUrl, nameLink, date, calories, fat, protein, salt}
  const statusDiv = document.getElementById('status');
  const progressDiv = document.getElementById('progress');

  // Add event listeners
  if (injectButton) {
    injectButton.addEventListener('click', async function () {
      console.log('🔧 Inject button clicked');

      try {
        injectButton.disabled = true;
        injectButton.textContent = 'Injecting...';
        statusDiv.textContent = 'Injecting content script...';

        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Inject the content script manually
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content-script.js'],
        });

        statusDiv.textContent = '✅ Content script injected successfully';
        console.log('✅ Content script injected');
      } catch (error) {
        console.error('❌ Error injecting script:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        injectButton.disabled = false;
        injectButton.textContent = 'Inject Content Script';
      }
    });
  }

  if (scrapeButton) {
    scrapeButton.addEventListener('click', async function () {
      console.log('🔍 Scrape button clicked');

      try {
        // Update UI
        scrapeButton.disabled = true;
        scrapeButton.textContent = 'Scraping...';
        statusDiv.textContent = 'Starting scrape...';

        // Get active tab
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        console.log('🔧 Current tab:', tab);

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Check if we're on a Carrefour page
        if (!tab.url || !tab.url.includes('carrefour.es')) {
          statusDiv.textContent = '❌ Please navigate to a Carrefour page first';
          return;
        }

        // Send message to content script
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'scrapeAllCategoriesWithoutNavigation',
        });

        if (response.success) {
          statusDiv.textContent = `✅ ${response.message}`;
          console.log('✅ Scraping completed successfully');
        } else {
          statusDiv.textContent = `❌ Error: ${response.message}`;
          console.error('❌ Scraping failed:', response.message);
        }
      } catch (error) {
        console.error('❌ Error in popup:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        // Reset UI
        scrapeButton.disabled = false;
        scrapeButton.textContent = 'Scrape Carrefour Data';
      }
    });
  }

  // Add event listener for scraping nutrition data
  if (scrapeNutritionButton) {
    scrapeNutritionButton.addEventListener('click', async function () {
      console.log('🥗 Scrape Nutrition button clicked');

      try {
        // Update UI
        scrapeNutritionButton.disabled = true;
        scrapeNutritionButton.textContent = 'Scraping Nutritions...';
        statusDiv.textContent = 'Starting nutrition scraping...';

        // Get active tab
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Check if we're on a Carrefour page
        if (!tab.url || !tab.url.includes('carrefour.es')) {
          statusDiv.textContent = '❌ Please navigate to a Carrefour page first';
          return;
        }

        // Send message to content script
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'scrapeProductNutritions',
        });

        if (response.success) {
          statusDiv.textContent = `✅ ${response.message}`;
          console.log('✅ Nutrition scraping completed successfully');
        } else {
          statusDiv.textContent = `❌ Error: ${response.message}`;
          console.error('❌ Nutrition scraping failed:', response.message);
        }
      } catch (error) {
        console.error('❌ Error in popup:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        // Reset UI
        scrapeNutritionButton.disabled = false;
        scrapeNutritionButton.textContent = 'Scrape Product Nutritions';
      }
    });
  }

  // Add event listener for scraping products with nutritions
  if (scrapeProductsWithNutritionsButton) {
    scrapeProductsWithNutritionsButton.addEventListener('click', async function () {
      console.log('🔄 Scrape Products with Nutritions button clicked');

      try {
        // Update UI
        scrapeProductsWithNutritionsButton.disabled = true;
        scrapeProductsWithNutritionsButton.textContent = 'Scraping Products + Nutritions...';
        statusDiv.textContent = 'Starting complete scraping (products + nutritions)...';

        // Get active tab
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Check if we're on a Carrefour page
        if (!tab.url || !tab.url.includes('carrefour.es')) {
          statusDiv.textContent = '❌ Please navigate to a Carrefour page first';
          return;
        }

        // Send message to content script
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'scrapeProductsWithNutritions',
        });

        if (response.success) {
          statusDiv.textContent = `✅ ${response.message}`;
          console.log('✅ Complete scraping completed successfully');
        } else {
          statusDiv.textContent = `❌ Error: ${response.message}`;
          console.error('❌ Complete scraping failed:', response.message);
        }
      } catch (error) {
        console.error('❌ Error in popup:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        // Reset UI
        scrapeProductsWithNutritionsButton.disabled = false;
        scrapeProductsWithNutritionsButton.textContent = 'Scrape Products with Nutritions';
      }
    });
  }

  // Add event listener for scraping all categories
  const scrapAllButton = document.getElementById('scrapAllButton'); // scrape all 3 URLs {name, price, pricePerUnit, imageUrl, nameLink, date}
  if (scrapAllButton) {
    scrapAllButton.addEventListener('click', async function () {
      console.log('🥬 Scrap All button clicked');

      try {
        // Update UI
        scrapAllButton.disabled = true;
        scrapAllButton.textContent = '🥬 Scraping 3 Categories...';
        statusDiv.textContent = 'Starting scrape (3 URLs)...';

        // Get active tab
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Check if we're on a Carrefour page
        if (!tab.url || !tab.url.includes('carrefour.es')) {
          statusDiv.textContent = '❌ Please navigate to a Carrefour page first';
          return;
        }

        // Send message to content script
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'scrapeFreshProducts',
        });

        if (response.success) {
          statusDiv.textContent = `✅ ${response.message}`;
          console.log('✅ All categories scraping completed successfully');
        } else {
          statusDiv.textContent = `❌ Error: ${response.message}`;
          console.error('❌ All categories scraping failed:', response.message);
        }
      } catch (error) {
        console.error('❌ Error in popup:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        // Reset UI
        scrapAllButton.disabled = false;
        scrapAllButton.textContent = ' Scrape All (3 URLs)'; // scrape all 3 URLs {name, price, pricePerUnit, imageUrl, nameLink, date}
      }
    });
  }

  // Add event listener for scraping prices only
  const scrapePricesButton = document.getElementById('scrapePricesButton'); // scrape prices only {price, pricePerUnit, date}
  if (scrapePricesButton) {
    scrapePricesButton.addEventListener('click', async function () {
      console.log('💰 Scrape Prices button clicked');

      try {
        // Update UI
        scrapePricesButton.disabled = true;
        scrapePricesButton.textContent = '💰 Scraping Prices...';
        statusDiv.textContent = 'Starting price scraping...';

        // Get active tab
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab.id) {
          throw new Error('No active tab found');
        }

        // Check if we're on a Carrefour page
        if (!tab.url || !tab.url.includes('carrefour.es')) {
          statusDiv.textContent = '❌ Please navigate to a Carrefour page first';
          return;
        }

        // Send message to content script
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'scrapePricesOnly',
        });

        if (response.success) {
          statusDiv.textContent = `✅ ${response.message}`;
          console.log('✅ Price scraping completed successfully');
        } else {
          statusDiv.textContent = `❌ Error: ${response.message}`;
          console.error('❌ Price scraping failed:', response.message);
        }
      } catch (error) {
        console.error('❌ Error in popup:', error);
        statusDiv.textContent = `❌ Error: ${error.message}`;
      } finally {
        // Reset UI
        scrapePricesButton.disabled = false;
        scrapePricesButton.textContent = '💰 Scrape Prices';
      }
    });
  }

  // Test connection to content script
  async function testConnection() {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      console.log('🔧 Testing connection for tab:', tab);

      if (!tab.url || !tab.url.includes('carrefour.es')) {
        statusDiv.textContent = '❌ Please navigate to a Carrefour page (carrefour.es)';
        return;
      }

      if (tab.id) {
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'test',
        });
        if (response.success) {
          statusDiv.textContent = '✅ Connected to content script';
        }
      }
    } catch (error) {
      console.error('❌ Connection test failed:', error);
      statusDiv.textContent =
        '❌ Content script not loaded. Click "Inject Content Script" or refresh the page.';
    }
  }

  // Test connection on load
  testConnection();
});

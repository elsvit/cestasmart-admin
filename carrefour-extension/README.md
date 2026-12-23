# Carrefour Scraper Extension

A Chrome browser extension to scrape product data from Carrefour.

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked" and select this folder
4. The extension icon will appear in your toolbar

## Usage

1. Navigate to `https://www.carrefour.es/supermercado/la-despensa/cat20001/c`
2. Click the extension icon in your toolbar
3. Click "Scrape All Products" to start scraping
4. Wait for completion (it will navigate through all categories)
5. Click "Download Data" to save the JSON file

## Features

- 📂 Scrape categories
- 🛍️ Scrape all products from all categories
- 💾 Download data as JSON
- 🗑️ Clear stored data
- ⏳ Respectful 1-second delays between requests
- 📜 Auto-scrolling to load all products

## File Structure

```
carrefour-extension/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.js              # Popup logic
├── content-script.js     # Main scraping logic
├── background.js         # Background script
└── README.md            # Installation and usage instructions
```

## How to Install:

1. **Navigate to the `carrefour-extension` folder** in your project
2. **Open Chrome** and go to `chrome://extensions/`
3. **Enable "Developer mode"** (toggle in top right)
4. **Click "Load unpacked"** and select the `carrefour-extension` folder
5. **The extension icon** will appear in your toolbar

## How to Use:

1. **Navigate to** `https://www.carrefour.es/supermercado/la-despensa/cat20001/c`
2. **Click the extension icon** in your toolbar
3. **Click "Scrape All Products"** to start scraping
4. **Wait for completion** (it will navigate through all categories with 1-second delays)
5. **Click "Download Data"** to save the JSON file

The extension is now completely separate from your main project and can be used independently! 
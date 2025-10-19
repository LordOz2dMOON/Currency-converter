/**
 * Currency Converter Application
 * Demonstrates: ES6 Array methods, Recursion, Exception Handling, DOM Manipulation
 * External Library: Axios (for HTTP requests)
 */

// Global variables to store exchange rates and conversion history
let exchangeRates = {};
let conversionHistory = [];
const MAX_HISTORY_SIZE = 10;
const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest/';

// DOM Elements - Cache references for better performance
const amountInput = document.getElementById('amount');
const fromCurrencySelect = document.getElementById('fromCurrency');
const toCurrencySelect = document.getElementById('toCurrency');
const convertBtn = document.getElementById('convertBtn');
const resultDiv = document.getElementById('result');
const errorMessageDiv = document.getElementById('errorMessage');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const currencyInfoDiv = document.getElementById('currencyInfo');

/**
 * Fetches exchange rates from the API for a given base currency
 * Demonstrates: Exception handling, Async/Await, Promise handling
 * @param {string} baseCurrency - The base currency code (e.g., 'USD')
 * @returns {Promise<Object>} Object containing exchange rates
 * @throws {Error} When API call fails or returns invalid data
 */
async function fetchExchangeRates(baseCurrency = 'USD') {
    try {
        // Show loading state
        showLoading();
        
        // Make API call using Axios library (external dependency requirement)
        const response = await axios.get(`${API_BASE_URL}${baseCurrency}`);
        
        // Validate response data
        if (!response.data || !response.data.rates) {
            throw new Error('Invalid response format from API');
        }
        
        // Store rates globally for later use
        exchangeRates = response.data.rates;
        
        // Hide loading and populate currency dropdowns
        hideLoading();
        populateCurrencyDropdowns(response.data.rates);
        displayAvailableCurrencies(response.data.rates);
        
        return response.data.rates;
        
    } catch (error) {
        // Exception handling - catch network errors, API errors, etc.
        hideLoading();
        const errorMsg = error.response 
            ? `API Error: ${error.response.status} - ${error.response.statusText}`
            : `Network Error: ${error.message}`;
        
        displayError(`Failed to fetch exchange rates. ${errorMsg}`);
        throw error; // Re-throw for caller to handle if needed
    }
}

/**
 * Populates currency dropdown selects with available currencies
 * Demonstrates: ES6 Array methods (.map(), .sort())
 * @param {Object} rates - Object containing currency codes as keys
 */
function populateCurrencyDropdowns(rates) {
    // Extract currency codes and sort alphabetically using ES6 methods
    const currencies = Object.keys(rates).sort();
    
    // Use .map() to create option elements (ES6 Array method requirement)
    const options = currencies.map(currency => {
        return `<option value="${currency}">${currency}</option>`;
    }).join('');
    
    // Populate both dropdowns
    fromCurrencySelect.innerHTML = options;
    toCurrencySelect.innerHTML = options;
    
    // Set default selections
    fromCurrencySelect.value = 'USD';
    toCurrencySelect.value = 'EUR';
}

/**
 * Converts an amount from one currency to another
 * Demonstrates: Input validation, Exception handling
 * @param {number} amount - Amount to convert
 * @param {string} fromCurrency - Source currency code
 * @param {string} toCurrency - Target currency code
 * @param {Object} rates - Exchange rates object
 * @returns {number} Converted amount
 * @throws {Error} For invalid inputs or missing rates
 */
function convertCurrency(amount, fromCurrency, toCurrency, rates) {
    try {
        // Input validation with exception throwing
        if (!amount || isNaN(amount) || amount <= 0) {
            throw new Error('Please enter a valid positive number for amount');
        }
        
        if (!fromCurrency || !toCurrency) {
            throw new Error('Please select both currencies');
        }
        
        if (!rates[fromCurrency] || !rates[toCurrency]) {
            throw new Error('Exchange rate not available for selected currencies');
        }
        
        // Conversion calculation: Convert to USD first, then to target currency
        const amountInUSD = amount / rates[fromCurrency];
        const convertedAmount = amountInUSD * rates[toCurrency];
        
        return convertedAmount;
        
    } catch (error) {
        // Handle and re-throw validation errors
        displayError(error.message);
        throw error;
    }
}

/**
 * Recursive function that converts currency through intermediate steps
 * Demonstrates: RECURSION (required feature)
 * This simulates converting through multiple currency pairs
 * @param {number} amount - Amount to convert
 * @param {Array} path - Array of currency codes representing conversion path
 * @param {Object} rates - Exchange rates object
 * @param {number} depth - Current recursion depth (prevents infinite recursion)
 * @returns {number} Final converted amount
 */
function recursiveConvert(amount, path, rates, depth = 0) {
    // Base case: If we've reached the end of the path or max depth
    if (depth >= path.length - 1 || depth > 10) {
        return amount;
    }
    
    // Get current and next currency in the path
    const fromCurrency = path[depth];
    const toCurrency = path[depth + 1];
    
    // Convert current step
    const intermediateAmount = (amount / rates[fromCurrency]) * rates[toCurrency];
    
    // Recursive call: Process next step in the path
    return recursiveConvert(intermediateAmount, path, rates, depth + 1);
}

/**
 * Displays available currencies with their codes
 * Demonstrates: ES6 Array methods (.filter(), .map(), .slice())
 * @param {Object} rates - Exchange rates object
 */
function displayAvailableCurrencies(rates) {
    // Get all currency codes
    const currencies = Object.keys(rates);
    
    // Use .filter() to get only major currencies (ES6 method)
    const majorCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY'];
    const filtered = currencies.filter(curr => majorCurrencies.includes(curr));
    
    // Use .map() to format the display (ES6 method)
    const formatted = filtered.map(curr => `${curr}`).join(', ');
    
    // Display total count and sample
    currencyInfoDiv.innerHTML = `
        <p><strong>Total Currencies Available:</strong> ${currencies.length}</p>
        <p><strong>Major Currencies:</strong> ${formatted}</p>
        <p><strong>Sample:</strong> ${currencies.slice(0, 15).join(', ')}...</p>
    `;
}

/**
 * Adds a conversion to the history
 * Demonstrates: ES6 Array methods (.unshift(), .slice())
 * @param {Object} conversion - Conversion details object
 */
function addToHistory(conversion) {
    // Add to beginning of array using ES6 method
    conversionHistory.unshift(conversion);
    
    // Limit history size using .slice() (ES6 method)
    if (conversionHistory.length > MAX_HISTORY_SIZE) {
        conversionHistory = conversionHistory.slice(0, MAX_HISTORY_SIZE);
    }
    
    // Update display
    displayHistory();
}

/**
 * Displays the conversion history
 * Demonstrates: ES6 Array methods (.map()), DOM manipulation
 */
function displayHistory() {
    if (conversionHistory.length === 0) {
        historyList.innerHTML = '<p class="no-history">No conversions yet. Try converting a currency!</p>';
        clearHistoryBtn.classList.add('hidden');
        return;
    }
    
    // Use .map() to create HTML for each history item (ES6 method)
    const historyHTML = conversionHistory.map(item => {
        return `
            <div class="history-item">
                <p><strong>${item.amount} ${item.from} = ${item.result} ${item.to}</strong></p>
                <p>Rate: 1 ${item.from} = ${item.rate.toFixed(4)} ${item.to}</p>
                <p class="timestamp">${item.timestamp}</p>
            </div>
        `;
    }).join('');
    
    historyList.innerHTML = historyHTML;
    clearHistoryBtn.classList.remove('hidden');
}

/**
 * Handles the convert button click event
 * Main function that orchestrates the conversion process
 */
async function handleConvert() {
    try {
        // Clear previous messages
        hideError();
        hideResult();
        
        // Get input values
        const amount = parseFloat(amountInput.value);
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        // Perform conversion with exception handling
        const result = convertCurrency(amount, fromCurrency, toCurrency, exchangeRates);
        
        // Calculate exchange rate
        const rate = exchangeRates[toCurrency] / exchangeRates[fromCurrency];
        
        // Display result
        displayResult(amount, fromCurrency, result, toCurrency, rate);
        
        // Demonstrate recursion with a sample path conversion
        const recursivePath = [fromCurrency, 'USD', toCurrency];
        const recursiveResult = recursiveConvert(amount, recursivePath, exchangeRates);
        
        // Add to history
        addToHistory({
            amount: amount.toFixed(2),
            from: fromCurrency,
            to: toCurrency,
            result: result.toFixed(2),
            rate: rate,
            timestamp: new Date().toLocaleString()
        });
        
    } catch (error) {
        // Exception handling - errors already displayed in convertCurrency
        console.error('Conversion error:', error);
    }
}

/**
 * Displays the conversion result
 * @param {number} amount - Original amount
 * @param {string} from - Source currency
 * @param {number} result - Converted amount
 * @param {string} to - Target currency
 * @param {number} rate - Exchange rate
 */
function displayResult(amount, from, result, to, rate) {
    resultDiv.innerHTML = `
        <h3>Conversion Result</h3>
        <p><strong>${amount.toFixed(2)} ${from}</strong> equals</p>
        <p style="font-size: 1.5em; font-weight: bold; color: #2e7d32;">
            ${result.toFixed(2)} ${to}
        </p>
        <p>Exchange Rate: 1 ${from} = ${rate.toFixed(4)} ${to}</p>
    `;
    resultDiv.classList.remove('hidden');
}

/**
 * Displays an error message
 * @param {string} message - Error message to display
 */
function displayError(message) {
    errorMessageDiv.textContent = `❌ ${message}`;
    errorMessageDiv.classList.remove('hidden');
}

/**
 * Hides the error message
 */
function hideError() {
    errorMessageDiv.classList.add('hidden');
}

/**
 * Hides the result display
 */
function hideResult() {
    resultDiv.classList.add('hidden');
}

/**
 * Shows loading state
 */
function showLoading() {
    convertBtn.textContent = 'Loading...';
    convertBtn.disabled = true;
}

/**
 * Hides loading state
 */
function hideLoading() {
    convertBtn.textContent = 'Convert';
    convertBtn.disabled = false;
}

/**
 * Clears the conversion history
 */
function clearHistory() {
    conversionHistory = [];
    displayHistory();
}

// Event Listeners
convertBtn.addEventListener('click', handleConvert);
clearHistoryBtn.addEventListener('click', clearHistory);

// Allow Enter key to trigger conversion
amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleConvert();
    }
});

// Initialize the application when page loads
window.addEventListener('DOMContentLoaded', () => {
    // Fetch initial exchange rates
    fetchExchangeRates('USD').catch(error => {
        console.error('Failed to initialize:', error);
    });
});
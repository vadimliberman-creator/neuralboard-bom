/**
 * AI Power Engineering System - Central Color Logic System
 * Defines the "Truth" for visualization across UI and 3D Models.
 */

export const STATUS_COLORS = {
    ACTIVE: '#00FF00',    // Green
    OBSOLETE: '#800000',  // Bordeaux Red
    EOL: '#FF8C00',       // Dark Orange
    NRFND: '#0000FF',     // Blue
    UNKNOWN: '#64748b'    // Slate 500 (Fallback)
};

/**
 * Returns the Hex Color Code for a given Component Status.
 * @param {string} status - The component status string (e.g., 'ACTIVE', 'EOL')
 * @returns {string} Hex Color Code
 */
export const getStatusColor = (status) => {
    const normalized = status?.toUpperCase();
    return STATUS_COLORS[normalized] || STATUS_COLORS.UNKNOWN;
};

/**
 * Determines the Stock Traffic Light Color based on Business Rules.
 * @param {number} stock - Quantity in stock
 * @param {number} leadTimeWeeks - Lead time in weeks
 * @returns {string} 'green' | 'yellow' | 'red'
 */
export const getStockStatus = (stock, leadTimeWeeks) => {
    if (stock > 0) {
        return 'green'; // In Stock
    }
    // No Stock Logic
    if (leadTimeWeeks < 10) {
        return 'yellow'; // Short Lead Time
    }
    return 'red'; // Long Lead Time (> 10w)
};

/**
 * Returns the Hex Color for the Stock Traffic Light.
 * @param {string} trafficLightState - 'green', 'yellow', 'red'
 */
export const getStockHex = (trafficLightState) => {
    switch (trafficLightState) {
        case 'green': return '#22c55e'; // Tailwind green-500
        case 'yellow': return '#eab308'; // Tailwind yellow-500
        case 'red': return '#ef4444'; // Tailwind red-500
        default: return '#64748b';
    }
};

/**
 * Returns color for FFF Compatibility Mode.
 * @param {string} compatibility - 'Full', 'Partial', 'None'
 */
export const getFFFColor = (compatibility) => {
    switch (compatibility?.toLowerCase()) {
        case 'full': return '#22c55e'; // Green
        case 'partial': return '#f97316'; // Orange
        case 'none': return '#ef4444'; // Red
        default: return '#64748b';
    }
};

// Convert NaN to null (works for both numbers and other data types)
function cleanValue(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'number' && isNaN(value)) return null;
    return value;
}

module.exports = {cleanValue}
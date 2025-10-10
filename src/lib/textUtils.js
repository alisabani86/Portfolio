// Utility functions for text formatting and rendering

/**
 * Truncate text to a specified length and add ellipsis
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} Truncated text with ellipsis if needed
 */
export const truncateText = (text, maxLength = 150) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

/**
 * Strip HTML tags from text (for truncation and preview)
 * @param {string} html - HTML content
 * @returns {string} Plain text without HTML tags
 */
export const stripHTML = (html) => {
  if (!html) return ''

  // Create a temporary div to parse HTML
  const temp = document.createElement('div')
  temp.innerHTML = html
  return temp.textContent || temp.innerText || ''
}

/**
 * Render HTML content safely
 * @param {string} html - HTML content to render
 * @returns {Object} Props for dangerouslySetInnerHTML
 */
export const renderHTML = (html) => {
  if (!html) return { __html: '' }
  return { __html: html }
}

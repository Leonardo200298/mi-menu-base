/**
 * @typedef {Object} Dish
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {number} price
 * @property {string[]} tags
 */

/**
 * @typedef {Object} DishPayload
 * @property {string} name
 * @property {string} description
 * @property {number} price
 * @property {string[]} tags
 */

/**
 * @typedef {Object} DishFormInput
 * @property {string} name
 * @property {string} description
 * @property {string} price
 * @property {string[]} tags
 */

/**
 * @typedef {Object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {Dish[]} items
 */

/**
 * @typedef {Object} CategoryInput
 * @property {string} name
 * @property {string} [description]
 */

/**
 * @typedef {Object} MenuIdentityPatch
 * @property {string} [restaurantName]
 * @property {string} [subtitle]
 * @property {string} [footerNote]
 */

/**
 * @typedef {Object} Menu
 * @property {string} restaurantName
 * @property {string} subtitle
 * @property {string} footerNote
 * @property {Category[]} categories
 */

/**
 * @typedef {Object} SaveMenuResult
 * @property {boolean} syncedRemote
 * @property {Menu} menu
 */

/**
 * @typedef {Object} ValidationResult
 * @property {boolean} valid
 * @property {string} [error]
 */

export {}

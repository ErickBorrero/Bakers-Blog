/**
 * Migration 2: remove the old text time fields from Recipe.
 *
 * Only run this AFTER migration 1, once you've opened a recipe in Contentful
 * and checked the new "(minutes)" fields have the right numbers in them.
 *
 * Run with:  npm run migrate -- 02
 */
module.exports = function (migration) {
  const recipe = migration.editContentType('recipe');
  for (const id of ['prepTime', 'cookTime', 'riseTime', 'totalTime']) recipe.deleteField(id);
};

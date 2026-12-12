/**
 * A recipe shown as a little recipe card. Used on the home page (rendered as
 * plain HTML, no JavaScript) and inside the recipe search on /recipes/.
 */
import type { RecipeSummary } from '../../lib/contentful';
import { imgUrl, srcSet } from '../../lib/images';
import { formatMinutes } from '../../lib/recipe-utils';

export default function RecipeCard({ recipe, headingLevel = 3 }: { recipe: RecipeSummary; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <article className="recipe-card">
      <a className="recipe-card__link" href={`/recipes/${recipe.slug}/`}>
        <div className="recipe-card__photo">
          {recipe.image ? (
            <img
              src={imgUrl(recipe.image, { w: 600, h: 480, fit: 'fill' })}
              srcSet={srcSet(recipe.image, [400, 600, 900], 0.8)}
              sizes="(min-width: 60rem) 22rem, (min-width: 40rem) 45vw, 92vw"
              alt={recipe.image.alt || recipe.title}
              width={600}
              height={480}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="recipe-card__nophoto" aria-hidden="true" />
          )}
        </div>
        <div className="recipe-card__card">
          <H className="recipe-card__title">{recipe.title}</H>
          {recipe.totalMinutes ? <p className="recipe-card__time">{formatMinutes(recipe.totalMinutes)}</p> : null}
        </div>
      </a>
    </article>
  );
}

import { createClient } from 'contentful'

const client = createClient({
	space: process.env.REACT_APP_CONTENTFUL_SPACE_ID || '',
	accessToken: process.env.REACT_APP_CONTENTFUL_ACCESS_TOKEN || '',
})

/**
 * Fetch all blog posts, newest first.
 * Content type in Contentful should be named: blogPost
 * Fields: title, slug, excerpt, heroImage, publishedDate, tags, body (Rich Text)
 */
export const getPosts = async () => {
	if (!process.env.REACT_APP_CONTENTFUL_SPACE_ID) return []
	const res = await client.getEntries({
		content_type: 'blogPost',
		order: '-fields.publishedDate',
	})
	return res.items.map((item) => ({
		id: item.sys.id,
		title: item.fields.title,
		slug: item.fields.slug,
		excerpt: item.fields.excerpt,
		image: item.fields.heroImage?.fields?.file?.url ? 'https:' + item.fields.heroImage.fields.file.url : null,
		date: new Date(item.fields.publishedDate).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		}),
		tags: item.fields.tags || [],
	}))
}

/**
 * Fetch a single post by its Contentful entry ID.
 */
export const getPostById = async (id) => {
	if (!process.env.REACT_APP_CONTENTFUL_SPACE_ID) return null
	const item = await client.getEntry(id)
	return {
		id: item.sys.id,
		title: item.fields.title,
		slug: item.fields.slug,
		excerpt: item.fields.excerpt,
		body: item.fields.body,
		image: item.fields.heroImage?.fields?.file?.url ? 'https:' + item.fields.heroImage.fields.file.url : null,
		date: new Date(item.fields.publishedDate).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		}),
		tags: item.fields.tags || [],
		author: item.fields.author || "Baker's Blog",
	}
}

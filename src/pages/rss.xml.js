import rss from '@astrojs/rss';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';
import { getExcerpt, getSortedBlogPosts } from '../lib/utils';

export async function GET(context) {
	const posts = await getSortedBlogPosts();
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts.map((post) => ({
			title: post.data.title,
			pubDate: post.data.date,
			description: post.data.description ?? getExcerpt(post.body, 200),
			categories: post.data.tags,
			link: `/posts/${post.id}/`,
		})),
	});
}

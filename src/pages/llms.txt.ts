import { siteConfig } from "@/config/site";
import {
	getBlogPath,
	getFeedPath,
	getPostPath,
	getSearchPath,
	getTagsPath,
	getVisiblePosts,
} from "@/features/content-site/lib/content";
import { getAssetPath } from "@/lib/utils";

import type { APIRoute } from "astro";

// A plain-text map of the site for AI agents (https://llmstxt.org). Part of the optional content feature: it lists
// the published articles, so delete it together with src/features/content-site/.
export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
	const baseUrl = site ?? new URL(siteConfig.url);
	const url = (path: string) => new URL(path, baseUrl).href;
	const posts = await getVisiblePosts();

	const body = [
		`# ${siteConfig.name}`,
		"",
		`> ${siteConfig.description}`,
		"",
		"## Canonical URLs",
		"",
		`- Home: ${url(getAssetPath(""))}`,
		`- Blog: ${url(getBlogPath())}`,
		`- Tags: ${url(getTagsPath())}`,
		`- Search: ${url(getSearchPath())}`,
		`- RSS Feed: ${url(getFeedPath())}`,
		"",
		"## Articles",
		"",
		...posts.map((post) => `- [${post.data.title}](${url(getPostPath(post))}): ${post.data.description}`),
		"",
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};

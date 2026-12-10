export interface SiteConfig {
	name: string;
	description: string;
	url: string;
	base: string;
	language: string;
	locale: string;
	/** Campaign source that ownLink() puts on links to Gabriel's other sites, in snake_case, such as "mindful_apps". */
	utmSource: string;
	/**
	 * Shared website tracking (WebsiteTracking.astro). Public identifiers only; an empty value turns that service off.
	 * siteId is the site's id in gabrielbacha.com-website/website-tracking/sites.mjs.
	 */
	tracking: {
		siteId: string;
		gaId: string;
		gtmId: string;
		posthogKey: string;
		posthogHost: string;
	};
	themeColor: {
		light: string;
		dark: string;
	};
	navigation: Array<{
		label: string;
		href: string;
	}>;
	socialMedia: {
		instagram?: string;
		twitter?: string;
	};
}

export const siteConfig: SiteConfig = {
	// project-init:start
	name: "Your Brand",
	description: "A modern, minimal coming-soon landing page built with Astro, React, and Tailwind CSS.",
	url: "https://example.com",
	base: "/",
	// project-init:end
	language: "en",
	locale: "en_US",
	utmSource: "",
	tracking: {
		siteId: "",
		gaId: "",
		gtmId: "",
		posthogKey: "",
		posthogHost: "",
	},
	themeColor: {
		light: "#ffffff",
		dark: "#0a0a0a",
	},
	navigation: [
		{ label: "Blog", href: "blog/" },
		{ label: "Tags", href: "tags/" },
		{ label: "Search", href: "search/" },
	],
	socialMedia: {
		instagram: undefined,
		twitter: undefined,
	},
};

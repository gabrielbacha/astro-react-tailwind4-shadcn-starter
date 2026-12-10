import { siteConfig } from "@/config/site";

const snakeCase = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const bareHost = (hostname: string) => hostname.toLowerCase().replace(/^www\./, "");

/**
 * Adds UTM tags to a link to one of Gabriel's other sites, as the UTM Tracking Plan asks: source is
 * `siteConfig.utmSource`, medium is `referral`, campaign is `cross_site` unless given, and content names the placement
 * (for example `footer_personal_website`). Relative links and links to this site's own host come back unchanged.
 * `pnpm test:built` fails on a link to an own site that lacks the tags.
 */
export function ownLink(href: string, { content, campaign = "cross_site" }: { content: string; campaign?: string }) {
	if (!/^https?:\/\//i.test(href)) return href;
	const url = new URL(href);
	if (bareHost(url.hostname) === bareHost(new URL(import.meta.env.SITE || siteConfig.url).hostname)) return href;
	const tags = {
		utm_source: siteConfig.utmSource,
		utm_medium: "referral",
		utm_campaign: campaign,
		utm_content: content,
	};
	for (const [key, value] of Object.entries(tags)) {
		if (!snakeCase.test(value))
			throw new Error(
				`ownLink(${href}): ${key} must be lowercase snake_case, not "${value}".` +
					(key === "utm_source" ? " Set siteConfig.utmSource." : ""),
			);
		url.searchParams.set(key, value);
	}
	return url.href;
}

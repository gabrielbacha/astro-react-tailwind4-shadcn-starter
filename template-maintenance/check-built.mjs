import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { resolve, join } from "node:path";
// Gabriel's own sites. Every built link to one of them (with or without www) carries utm_source, utm_medium and
// utm_campaign, as the UTM Tracking Plan asks; build such links with ownLink() from src/lib/own-link.ts.
const ownSites = new Set(["gabrielbacha.com", "mindfulapps.xyz", "basestudio.dev", "bacha.xyz", "imperfectlabs.com"]);
const requiredUtm = ["utm_source", "utm_medium", "utm_campaign"];
const root = resolve(process.env.ASTRO_TEST_DIST ?? "dist");
const manifest = JSON.parse(await readFile(join(root, "site.webmanifest"), "utf8"));
const base = manifest.scope;
if (
	typeof base !== "string" ||
	!base.startsWith("/") ||
	!base.endsWith("/") ||
	new URL(base, "http://fixture.invalid").pathname !== base
)
	throw new Error("Invalid built manifest scope.");
if (process.env.PUBLIC_BASE) {
	const segments = process.env.PUBLIC_BASE.split("/").filter(Boolean);
	const expected = segments.length ? "/" + segments.join("/") + "/" : "/";
	if (expected !== base) throw new Error("Configured base differs from the built artifact.");
}
const origin = JSON.parse(await readFile("src/lib/shared/site-contract-origin.json", "utf8"));
const hash = createHash("sha256")
	.update(await readFile("src/lib/shared/site-contract.ts"))
	.digest("hex");
if (origin.sha256 !== hash)
	throw new Error("Portable contract differs from its pinned owner. Materialize the shared source before building.");
for (const [path, expected] of Object.entries(origin.companions ?? {})) {
	const actual = createHash("sha256")
		.update(await readFile(path))
		.digest("hex");
	if (actual !== expected) throw new Error("Shared companion differs from pinned source: " + path);
}

const attributesOf = (tag) => {
	const attributes = {};
	for (const attribute of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))
		attributes[attribute[1]] = (attribute[2] ?? attribute[3] ?? attribute[4]).replace(/&(?:amp|#38|#x26);/gi, "&");
	return attributes;
};
const bareHost = (hostname) => hostname.toLowerCase().replace(/^www\./, "");
// The site's own host comes from the home page's canonical URL; links to it need no campaign tags.
const homeCanonical = (await readFile(join(root, "index.html"), "utf8"))
	.match(/<link\b[^>]*>/g)
	?.map(attributesOf)
	.find((attributes) => attributes.rel === "canonical")?.href;
if (!homeCanonical) throw new Error("dist/index.html has no canonical URL.");
const ownHost = bareHost(new URL(homeCanonical).hostname);
const untagged = [];

const exists = async (path) => {
	try {
		const entry = await stat(path);
		return entry.isFile() || (entry.isDirectory() && (await stat(join(path, "index.html"))).isFile());
	} catch {
		return false;
	}
};
let pages = 0,
	links = 0;
async function inspect(directory) {
	for (const entry of await readdir(directory, { withFileTypes: true })) {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) {
			await inspect(path);
			continue;
		}
		if (!entry.name.endsWith(".html")) continue;
		pages++;
		const html = await readFile(path, "utf8");
		for (const match of html.matchAll(/<(?:a|link|script|img|meta)\b[^>]*>/g)) {
			const attributes = attributesOf(match[0]);
			if (match[0].startsWith("<a") && /^https?:\/\//i.test(attributes.href ?? "")) {
				const target = new URL(attributes.href);
				const host = bareHost(target.hostname);
				if (host !== ownHost && ownSites.has(host) && requiredUtm.some((key) => !target.searchParams.get(key)))
					untagged.push(attributes.href + " in " + path);
			}
			const canonical =
				attributes.rel === "canonical" ||
				["og:url", "og:image"].includes(attributes.property) ||
				attributes.name === "twitter:image";
			const value = canonical ? (attributes.href ?? attributes.content) : (attributes.href ?? attributes.src);
			if (!value || value.startsWith("#") || /^(?:mailto|tel|data|blob):/.test(value)) continue;
			if (!canonical && /^[a-z][a-z0-9+.-]*:\/\//i.test(value)) continue;
			const url = new URL(value, "https://fixture.invalid");
			if (!url.pathname.startsWith(base))
				throw new Error("Output path omits configured base: " + value + " in " + path);
			const relative = decodeURIComponent(url.pathname.slice(base.length));
			if (!(canonical && entry.name === "404.html") && !(await exists(resolve(root, relative))))
				throw new Error("Broken generated internal link: " + value + " in " + path);
			links++;
		}
	}
}
await inspect(root);
if (untagged.length)
	throw new Error(
		"Links to Gabriel's own sites lack " + requiredUtm.join(", ") + " (use ownLink()):\n" + untagged.join("\n"),
	);
const required = ["sitemap-index.xml", "site.webmanifest"];
try {
	await stat("src/pages/rss.xml.ts");
	required.push("rss.xml");
} catch {
	/* Feed is optional after removing the content feature. */
}
try {
	await stat("src/pages/llms.txt.ts");
	required.push("llms.txt");
} catch {
	/* llms.txt is optional after removing the content feature. */
}
try {
	await stat("src/pages/search.astro");
	required.push("pagefind/pagefind.js");
} catch {
	/* Search is optional. */
}
for (const file of required)
	if (!(await exists(join(root, file)))) throw new Error("Missing generated artifact: " + file);
if (manifest.start_url !== base || manifest.scope !== base) throw new Error("Manifest launch/scope omits base.");
for (const icon of manifest.icons)
	if (!icon.src.startsWith(base) || !(await exists(join(root, icon.src.slice(base.length)))))
		throw new Error("Broken manifest icon: " + icon.src);
console.log(
	"PASS",
	pages,
	"built pages and",
	links,
	"internal/canonical references under",
	base,
	"with pinned portable contract",
	hash + "; every link to an own site other than",
	ownHost,
	"carries UTM tags",
);

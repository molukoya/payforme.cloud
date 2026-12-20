import { founder, founderUrl, founderStructuredData, SITE_URL } from "@shared/founder";

/**
 * The app is a client-rendered SPA, so every route gets the same index.html.
 * For pages that should rank on their own (today only /founder), swap in the
 * page's own head tags and a plain-HTML copy of its content, so crawlers and
 * link previews see the real page without running JavaScript. React replaces
 * the copy inside #root when it starts.
 */

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** JSON for a <script> block: escape "<" so the text can never close the tag. */
function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function normalizePath(url: string): string {
  const path = url.split(/[?#]/)[0] || "/";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

function setTitle(html: string, title: string): string {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
}

function setMeta(html: string, attr: "name" | "property", key: string, content: string): string {
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}

function setCanonical(html: string, href: string): string {
  return html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${escapeHtml(href)}" />`);
}

function founderBodyHtml(): string {
  const e = escapeHtml;
  const p = (text: string) => `<p>${e(text)}</p>`;
  return [
    `<div style="max-width:760px;margin:0 auto;padding:112px 24px 64px;font-family:Inter,system-ui,sans-serif;line-height:1.7;color:#1a1530">`,
    `<header>`,
    `<img src="${e(founder.photo)}" alt="${e(founder.photoAlt)}" width="200" height="200" style="border-radius:24px" />`,
    `<p>${e(founder.jobTitle)}</p>`,
    `<h1>${e(founder.name)}</h1>`,
    `<p>${e(founder.credentials)} · ${e(founder.role)}</p>`,
    `<p>${e(founder.tagline)}</p>`,
    `</header>`,
    `<section><h2>About Michael</h2>${founder.about.map(p).join("")}</section>`,
    `<section><h2>${e(founder.whyHeading)}</h2>${founder.why.map(p).join("")}</section>`,
    `<section><h2>${e(founder.howHeading)}</h2><ul>${founder.how.map((t) => `<li>${e(t)}</li>`).join("")}</ul></section>`,
    `<section><h2>${e(founder.experienceHeading)}</h2>${founder.experience
      .map((item) => `<h3>${e(item.title)}</h3>${p(item.text)}`)
      .join("")}</section>`,
    `<section><h2>Education</h2><ul>${founder.education
      .map((item) => `<li>${e(item.degree)}, ${e(item.school)}</li>`)
      .join("")}</ul></section>`,
    `<section><h2>Also building</h2><ul>${founder.ventures
      .map((v) => `<li><a href="${e(v.url)}">${e(v.name)}</a>: ${e(v.text)}</li>`)
      .join("")}</ul></section>`,
    `<nav><ul>${founder.links.map((l) => `<li><a href="${e(l.url)}" rel="me">${e(l.label)}</a></li>`).join("")}`,
    `<li><a href="/contact">Contact</a></li><li><a href="/">Payforme</a></li></ul></nav>`,
    `</div>`,
  ].join("");
}

function applyFounderSeo(html: string): string {
  const title = founder.pageTitle;
  const description = founder.metaDescription;
  const image = `${SITE_URL}${founder.ogImage}`;

  let out = setTitle(html, title);
  out = setMeta(out, "name", "description", description);
  out = setMeta(out, "name", "robots", "index, follow, max-image-preview:large");
  out = setCanonical(out, founderUrl);
  out = setMeta(out, "property", "og:type", "profile");
  out = setMeta(out, "property", "og:url", founderUrl);
  out = setMeta(out, "property", "og:title", title);
  out = setMeta(out, "property", "og:description", description);
  out = setMeta(out, "property", "og:image", image);
  out = setMeta(out, "property", "og:image:alt", founder.photoAlt);
  out = setMeta(out, "property", "profile:first_name", founder.givenName);
  out = setMeta(out, "property", "profile:last_name", founder.familyName);
  out = setMeta(out, "name", "twitter:title", title);
  out = setMeta(out, "name", "twitter:description", description);
  out = setMeta(out, "name", "twitter:image", image);
  out = out.replace(
    "</head>",
    `    <script type="application/ld+json">${jsonForScript(founderStructuredData())}</script>\n  </head>`,
  );
  out = out.replace(/<div id="root"><\/div>/, `<div id="root">${founderBodyHtml()}</div>`);
  return out;
}

/** Returns index.html with page-specific SEO for the requested URL, or unchanged. */
export function applyPageSeo(html: string, url: string): string {
  if (normalizePath(url) === founder.path) {
    return applyFounderSeo(html);
  }
  return html;
}

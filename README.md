# The account security guide

A static, dependency-free guide to password managers, master passwords and passkeys. It collects no credentials, uses no analytics or external runtime resources, and stores only checklist choices in browser local storage. The generator uses the browser's secure random source and the bundled [EFF large word list](https://www.eff.org/dice), by Joseph Bonneau for the Electronic Frontier Foundation ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); unmodified); generated passphrases are not stored or transmitted. External reference links are opened only when selected.

## Preview

Run `python -m http.server 8000` in this directory and visit <http://localhost:8000/>. The generator needs a secure context (HTTPS or localhost), JavaScript and the bundled word list. The checklist and guidance work without JavaScript; selections then last only while the page remains open. Run `node tests/checklist.cjs`, `node tests/generator.cjs`, `node tests/sections.cjs`, and `python tests/links.py` for automated checks.

## Publish to GitHub Pages

With approval, create a public repository named `password-managers`, commit and push the site to `main`, and select **Settings → Pages → Deploy from a branch → main → /(root)**. The project URL is `https://USERNAME.github.io/password-managers/`. See [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). Publishing makes the repository and site public.

## Optional custom domain

Only configure a domain after obtaining approval and choosing the real name. [Verify domain ownership](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages), add it to Pages settings, then follow GitHub's [DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). For a subdomain, use a CNAME pointing to `USERNAME.github.io`. For an apex domain, use GitHub's current A and AAAA records or supported ALIAS/ANAME records. Avoid wildcard DNS. Enable **Enforce HTTPS** once the certificate is available. GitHub may create a `CNAME` file when configured from a branch; do not use a placeholder.

## Maintenance

Review the linked primary sources and vendor documentation before each release, especially platform support, recovery, passkeys and pricing. Update the reviewed date when the claims have been checked. Test small and large screens, keyboard navigation, reduced motion, JavaScript disabled, storage failure and checklist persistence. Confirm external links and project-relative assets, and avoid adding analytics, third-party runtime resources or inputs for secrets.

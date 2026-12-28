# Readme

## Čeština

Cílem [Movapp.cz](https://www.movapp.cz/) je usnadnit dorozumění mezi Čechy a Ukrajinci. _Mова_ [mova] znamená ukrajinsky _jazyk_. Movapp je aplikace pro trénink jazyků.

Zdrojový kód je pod MIT licencí. Texty, obrázky a audiosoubory jsou pod licencí [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.cs).

### Historie a údržba projektu

Movapp vytvořili na jaře 2022 dobrovolníci z [Česko.Digital](https://cesko.digital/) v reakci na ruskou invazi na Ukrajinu. Nezisková organizace Česko.Digital projekt podporovala až do ukončení své činnosti na konci roku 2026. Repozitáře se přesunuly pod organizaci Movapp na GitHubu.

Movapp je v režimu údržby. O údržbu projektu a platby za domény se stará [RedTag.studio](https://redtag.studio/). Weby běží na [GitHub Pages](https://pages.github.com/). E-mailové služby zdarma poskytuje [Email.cz](https://email.cz/).

[O projektu](https://github.com/movappeu) · [Nahlásit problém na GitHubu](https://github.com/movappeu/movapp/issues/new?template=feedback.yml) · [pryvit@movapp.cz](mailto:pryvit@movapp.cz)

## Українська

Мета [Movapp.cz](https://www.movapp.cz/) – полегшити спілкування між чехами та українцями. Movapp — це програма для мовного навчання.

Вихідний код знаходиться під ліцензією MIT. Тексти, зображення та аудіофайли ліцензовані відповідно до [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.uk).

### Історія та підтримка проєкту

Навесні 2022 року волонтери [Česko.Digital](https://cesko.digital/) створили Movapp у відповідь на повномасштабне вторгнення Росії в Україну. Неприбуткова організація Česko.Digital підтримувала проєкт до припинення своєї діяльності наприкінці 2026 року. Репозиторії передали організації Movapp на GitHub.

Movapp працює в режимі технічної підтримки. [RedTag.studio](https://redtag.studio/) підтримує проєкт і оплачує домени. Сайти розміщені на [GitHub Pages](https://pages.github.com/). [Email.cz](https://email.cz/) безкоштовно надає послуги електронної пошти.

[Про проєкт](https://github.com/movappeu) · [Повідомити про проблему на GitHub](https://github.com/movappeu/movapp/issues/new?template=feedback.yml) · [pryvit@movapp.cz](mailto:pryvit@movapp.cz)

## English

The goal of [Movapp.cz](https://www.movapp.cz/) is to make communication between Czechs and Ukrainians easier. _Mова_ [mohva] means _language_ in Ukrainian. Movapp is an application for language training.

Source code is available under the MIT license. Text, pictures and audiofiles are available under the [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) license.

### Project history and maintenance

Volunteers from [Česko.Digital](https://cesko.digital/) created Movapp in spring 2022 in response to Russia’s invasion of Ukraine. Česko.Digital supported the project until the nonprofit’s closure at the end of 2026. The repositories moved to the Movapp GitHub organization.

Movapp is in maintenance mode. [RedTag.studio](https://redtag.studio/) maintains the project and pays for the domains. [GitHub Pages](https://pages.github.com/) hosts the websites. [Email.cz](https://email.cz/) provides free email hosting.

[Project overview](https://github.com/movappeu) · [Send feedback](https://github.com/movappeu/movapp/issues/new?template=feedback.yml) · [pryvit@movapp.cz](mailto:pryvit@movapp.cz)

## Development

The web uses [Next.js](https://nextjs.org/) to build static HTML for GitHub Pages. To run it locally:

```bash
git clone https://github.com/movappeu/movapp.git
cd movapp
nvm install
npm install --global npm@12.2.3
npm ci
npm run dev
```

Run tests:

```bash
npm test
npm run typecheck
npm run lint
```

Use the Node.js version in `.nvmrc` for local work and CI. `npm ci` installs the Cypress binary and the Chrome for Testing version selected by Puppeteer. Start the app in one terminal and run Cypress in another.

`npm run typecheck` and the development watcher use TypeScript 7. ESLint uses TypeScript 6 until `typescript-eslint` supports TypeScript 7 as a peer dependency.

```bash
npm run dev:app
npm run test:e2e
```

To measure browser code coverage, set `MOVAPP_COVERAGE=1` on both commands. Cypress writes the HTML and JSON reports to `coverage/cypress`. The reports include browser code loaded during the run.

### Build and test the static site

`npm run build` writes the complete site to `out/`. It generates the pages, legacy URL aliases, printable PDFs, sitemap, and country signpost. The build downloads dictionary and alphabet data from `data.movapp.eu` and uses Chromium to print the PDFs. Puppeteer installs a Chromium binary on supported platforms. Set `PUPPETEER_EXECUTABLE_PATH` to use an installed Chromium binary.

`NEXT_PUBLIC_COUNTRY_VARIANT` selects `cs` (the default), `sk`, or `pl`. Each export has the selected language at the root and Ukrainian under `/uk`. Set `NEXT_PUBLIC_BASE_PATH` when the site uses a repository path, such as `/movapp`. Set `NEXT_PUBLIC_SITE_ORIGIN` to the public origin when it differs from the country domain.

Run the browser checks against the exported files. The following example tests the Slovak variant at `/movapp`.

```bash
NEXT_PUBLIC_COUNTRY_VARIANT=sk NEXT_PUBLIC_BASE_PATH=/movapp npm run build
NEXT_PUBLIC_BASE_PATH=/movapp npm start
```

In a second terminal:

```bash
NEXT_PUBLIC_COUNTRY_VARIANT=sk CYPRESS_BASE_URL=http://127.0.0.1:3000/movapp \
  npm run test:e2e -- --expose 'checkPdfDownloads=true,signpostUrl=http://127.0.0.1:3000/movapp/singpost/' \
  --spec 'cypress/e2e/{about,information,kiosk,learning-media,migration,print,signpost}.cy.ts'
```

For the Czech export at the root, run all end-to-end specs and the visual comparisons. CI uses Chrome for Testing on Ubuntu 26.04 ARM64 for visual comparisons. Use the same environment to update the baselines. Install `fonts-noto-color-emoji` so Chrome renders the heart and Ukrainian flag on the country signpost. They cover page layouts, mobile navigation, print layouts, and learning activities.

```bash
npm run test:e2e -- --expose checkPdfDownloads=true
npm run test:visual
```

If an intentional change affects a screenshot, run `npm run test:visual -- --expose updateVisualBaselines=true` and review the PNG changes in `cypress/visual/baselines`. Pixel differences produce a diff image next to the current screenshot in `cypress/screenshots`.

### GitHub Pages

Select **GitHub Actions** as the Pages source in each repository. Set the [custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) in **Settings → Pages**.

| Repository | Custom domain | Content |
|---|---|---|
| `movapp` | `movapp.eu` | Country selector from `singpost/` |
| `movapp-cz` | `www.movapp.cz` | Czech (`cs`) |
| `movapp-sk` | `sk.movapp.eu` | Slovak (`sk`) |
| `movapp-pl` | `pl.movapp.eu` | Polish (`pl`) |

A push to `main` in `movapp` deploys the selector and builds the three country sites. Each country artifact contains two exports. `domain/` uses the custom domain root. `project/` uses the GitHub Pages repository path, such as `/movapp-cz`. Next.js embeds this path in the browser scripts at build time.

Set `directory: domain` in the deployment workflows for `movapp-cz`, `movapp-pl`, and `movapp-sk`. Each custom domain serves the local language at `/` and Ukrainian at `/uk/`. Both use assets under `/_next/`. Without a directory input, the shared workflow selects the export from the Pages base path. After a custom domain change, check the directory input and run **Deploy country site** again. You can also run **Build and deploy Movapp to GitHub Pages** manually from `main`.

To enable automatic country updates, set the Actions secret `MOVAPP_PUBLISH_TOKEN` in `movapp`. Use a fine-grained GitHub token with **Contents** read and write access to the three country repositories. Without the secret, the workflow reports a warning and leaves the country branches unchanged.

Each country repository must have a `main` branch with `.github/workflows/pages.yml` that calls `movappeu/movapp/.github/workflows/deploy-static.yml` at a pinned commit. When you change the shared deployment steps, update the commit in all three callers. The publisher updates both export directories and preserves `.github/` and `README.md`. Make content changes in `movapp`. A country push deploys the committed export without a build. To deploy it again, run **Deploy country site** from `main` in that repository.

`vercel.json` disables automatic Vercel deployments from Git. GitHub Actions publishes the static site to GitHub Pages.

GitHub Pages serves a single `404.html` with HTTP 404. The page selects Ukrainian in the browser for missing URLs under `/uk`. Existing aliases such as `/ua/dictionary` and `/raketa` use static redirect pages. Visitors select the site language through the URL or the language switch.

### Development Guidelines

- TypeScript everywhere (as much as posisble) Avoid the use of `any`, `as` typecasting, `ts-ignore`.
- Tailwind everywhere (as much as possible). We are trying to keep the styling approach consistent so stick to Tailwind unless you have a specific reason to use something else.
- Use `eslint` and `prettier` in your IDE.
- Keep it simple. A lot of our contributors are junior/mid-level developers so we favor code-readability and easy onboarding to optimal performance and code cleverness. Dumb is readable, readable is smart.
- Don't reinvent the wheel. For more complex, standard components (modal, dropdown, etc) we use 3rd party headless libraries like [HeadlessUI](https://headlessui.com/) or [RadixUI](https://www.radix-ui.com/).

### Development Onboarding Notes

- [Intro to Next.js](https://www.youtube.com/watch?v=Sklc_fQBmcs&ab_channel=Fireship)
- [Intro to TypeScript](https://www.youtube.com/watch?v=zQnBQ4tB3ZA&ab_channel=Fireship)
- [Intro to Tailwind](https://www.youtube.com/watch?v=mr15Xzb1Ook&ab_channel=Fireship)
- **Localization**: We use `next-i18next` to switch localization between the main site language (i.e., Czech) and Ukrainian.
  ```
  const { t } = useTranslation();
  ...
  <p>{t('homepage.box_child_title')}</p>
  ```
- **Language variants**: Use `NEXT_PUBLIC_COUNTRY_VARIANT` to build the Czech, Slovak, or Polish variant. See `utils/locales.ts`. The pull request workflow tests all three exports.

- The country signpost is also available at `/singpost/` in each export. See [singpost/signpost-readme.md](singpost/signpost-readme.md).

- **Data management**:

  - We use [Airtable](https://airtable.com/appLciQqZNGDR3J6W?) for managing the site content (phrases, categories).
  - The data is pulled into the [movapp-data](https://github.com/movappeu/movapp-data) repository, enriched with sounds generated using Azure text-to-speech API and hosted on a CDN at [data.movapp.eu](data.movapp.eu)
  - This website, as well as mobile apps pull the data from the CDN.

- **Generating PDFs**: Print templates are under `pages/**/pdf/`. The `utils/exportPdfs.ts` script renders the exported templates with Chromium and writes the downloads to `out/pdf/`. Use [break-inside](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) to control page breaks in print templates.

## Contributions

- Transliteration tables between Czech and Ukrainian were kindly provided by: [vsistek/ua-translit-cz/](https://github.com/vsistek/ua-translit-cz/) under an MIT license.

## Other repositories

- [Movapp data repository](https://github.com/movappeu/movapp-data)
- [Movapp for iOS](https://github.com/movappeu/movapp-apple)
- [Movapp for Android](https://github.com/movappeu/movapp-android)

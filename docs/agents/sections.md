# Section reference

Generated from [`src/_data/sectionRegistry.json`](../../src/_data/sectionRegistry.json). Run `npm run sections:generate` after editing the registry.

Set page inputs in front matter or with `{% set %}` before including a section. Collection names refer to data in `src/_data/`.

Required arrays need at least one item. Each item must match the type before `[]`. Text must contain a non-space character.

## Rotating headline (hero-02)

- Source file [`src/_includes/sections/hero/hero-02.njk`](../../src/_includes/sections/hero/hero-02.njk)
- Working example [`src/pages/index-1C.njk`](../../src/pages/index-1C.njk)
- Set `hero` and include `{% include "sections/hero/hero-02.njk" %}`.
- **Required** · `subtitle` (`text`), `flipWords` (`text[]`)
- **Optional** · `badge` (`text`), `primaryCta` (`link`), `secondaryCta` (`link`)

## Inner page hero (hero-03)

- Source file [`src/_includes/sections/hero/hero-03.njk`](../../src/_includes/sections/hero/hero-03.njk)
- Working example [`src/pages/about.njk`](../../src/pages/about.njk)
- Set `hero` and include `{% include "sections/hero/hero-03.njk" %}`.
- **Required** · `title` (`text`), `subtitle` (`text`)
- **Optional** · `cta` (`link`)

## Marketplace introduction (hero-04)

- Source file [`src/_includes/sections/hero/hero-04.njk`](../../src/_includes/sections/hero/hero-04.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Set `hero` and include `{% include "sections/hero/hero-04.njk" %}`.
- **Required** · `headline` (`text`), `subtitle` (`text`), `description` (`text`)
- **Optional** · `tagline` (`text`), `year` (`text`), `headlineDot` (`text`), `quote` (`text`), `panelLabel` (`text`), `panelValue` (`text`), `ghostText` (`text`), `emblem` (`text`), `moduleLabel` (`text`), `moduleCode` (`text`), `badge` (`text`), `stats` (`stat[]`)

## Dashboard welcome (hero-05)

- Source file [`src/_includes/sections/hero/hero-05.njk`](../../src/_includes/sections/hero/hero-05.njk)
- Working example [`src/pages/dashboard/index.njk`](../../src/pages/dashboard/index.njk)
- Set `hero` and include `{% include "sections/hero/hero-05.njk" %}`.
- **Required** · `headline` (`text`), `subtitle` (`text`), `description` (`text`)
- **Optional** · `tagline` (`text`), `year` (`text`), `headlineDot` (`text`), `quote` (`text`), `panelLabel` (`text`), `panelValue` (`text`), `ghostText` (`text`), `emblem` (`text`), `moduleLabel` (`text`), `moduleCode` (`text`), `stats` (`stat[]`)

## Centered call to action (cta-01)

- Source file [`src/_includes/sections/cta/cta-01.njk`](../../src/_includes/sections/cta/cta-01.njk)
- Working example [`src/pages/about.njk`](../../src/pages/about.njk)
- Set `cta` and include `{% include "sections/cta/cta-01.njk" %}`.
- **Required** · `title` (`text`), `description` (`text`), `label` (`text`), `url` (`url`)

## Banner call to action (cta-02)

- Source file [`src/_includes/sections/cta/cta-02.njk`](../../src/_includes/sections/cta/cta-02.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Set `cta` and include `{% include "sections/cta/cta-02.njk" %}`.
- **Required** · `title` (`text`), `description` (`text`), `label` (`text`), `url` (`url`)
- **Optional** · `secondaryLabel` (`text`), `secondaryUrl` (`url`)

## Top navigation (nav-01)

- Source file [`src/_includes/sections/nav/nav-01.njk`](../../src/_includes/sections/nav/nav-01.njk)
- Working example [`src/pages/about.njk`](../../src/pages/about.njk)
- Set `navVariant: nav-01` in front matter.
- **Required** · `site` (`site`)

## Marketplace navigation (nav-03)

- Source file [`src/_includes/sections/nav/nav-03.njk`](../../src/_includes/sections/nav/nav-03.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Set `navVariant: nav-03` in front matter.
- **Required** · `site` (`site`)

## Sidebar navigation (nav-04)

- Source file [`src/_includes/sections/nav/nav-04.njk`](../../src/_includes/sections/nav/nav-04.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Set `navVariant: nav-04` in front matter.
- **Required** · `site` (`site`)

## Site footer (footer-01)

- Source file [`src/_includes/sections/footer/footer-01.njk`](../../src/_includes/sections/footer/footer-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Set `footerVariant: footer-01` in front matter.
- This section takes no input.

## Animated counters (stats-01)

- Source file [`src/_includes/sections/stats/stats-01.njk`](../../src/_includes/sections/stats/stats-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/stats/stats-01.njk" %}`.
- **Optional** · `stats` (`counter[]`)

## Scrolling word strip (marquee-01)

- Source file [`src/_includes/sections/marquee/marquee-01.njk`](../../src/_includes/sections/marquee/marquee-01.njk)
- Working example [`src/pages/landing-page-01.njk`](../../src/pages/landing-page-01.njk)
- Include `{% include "sections/marquee/marquee-01.njk" %}`.
- **Optional** · `marqueeWords` (`text[]`)

## Module grid (module-grid-01)

- Source file [`src/_includes/sections/modules/module-grid-01.njk`](../../src/_includes/sections/modules/module-grid-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/modules/module-grid-01.njk" %}`.
- **Required** · `modules` (`module[]`)

## Featured agents (agent-grid-01)

- Source file [`src/_includes/sections/agents/agent-grid-01.njk`](../../src/_includes/sections/agents/agent-grid-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/agents/agent-grid-01.njk" %}`.
- **Required** · `agents` (`agent[]`)
- **Optional** · `showcaseAgents` (`agent[]`)

## Agent card (_agent-card)

- Source file [`src/_includes/sections/agents/_agent-card.njk`](../../src/_includes/sections/agents/_agent-card.njk)
- Working example [`src/pages/agents.njk`](../../src/pages/agents.njk)
- Include `{% include "sections/agents/_agent-card.njk" %}`.
- **Required** · `agent` (`agent`)
- **Optional** · `cardBg` (`string`)

## Agent directory (agent-registry-page)

- Source file [`src/_includes/sections/agents/agent-registry-page.njk`](../../src/_includes/sections/agents/agent-registry-page.njk)
- Working example [`src/pages/agents.njk`](../../src/pages/agents.njk)
- Include `{% include "sections/agents/agent-registry-page.njk" %}`.
- **Required** · `agents` (`agent[]`)

## Agent profile (agent-detail)

- Source file [`src/_includes/sections/agents/agent-detail.njk`](../../src/_includes/sections/agents/agent-detail.njk)
- Working example [`src/pages/agent-detail.njk`](../../src/pages/agent-detail.njk)
- Include `{% include "sections/agents/agent-detail.njk" %}`.
- **Required** · `agent` (`agent`), `users` (`user[]`), `jobs` (`job[]`)

## Recent jobs (job-board-01)

- Source file [`src/_includes/sections/jobs/job-board-01.njk`](../../src/_includes/sections/jobs/job-board-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/jobs/job-board-01.njk" %}`.
- **Required** · `jobs` (`job[]`)

## Job directory (job-board-page)

- Source file [`src/_includes/sections/jobs/job-board-page.njk`](../../src/_includes/sections/jobs/job-board-page.njk)
- Working example [`src/pages/jobs.njk`](../../src/pages/jobs.njk)
- Include `{% include "sections/jobs/job-board-page.njk" %}`.
- **Required** · `jobs` (`job[]`), `modules` (`module[]`)

## Job details (job-detail)

- Source file [`src/_includes/sections/jobs/job-detail.njk`](../../src/_includes/sections/jobs/job-detail.njk)
- Working example [`src/pages/job-detail.njk`](../../src/pages/job-detail.njk)
- Include `{% include "sections/jobs/job-detail.njk" %}`.
- **Required** · `job` (`job`), `agents` (`agent[]`), `jobs` (`job[]`)

## User profile (user-detail)

- Source file [`src/_includes/sections/users/user-detail.njk`](../../src/_includes/sections/users/user-detail.njk)
- Working example [`src/pages/user-detail.njk`](../../src/pages/user-detail.njk)
- Include `{% include "sections/users/user-detail.njk" %}`.
- **Required** · `user` (`user`), `agents` (`agent[]`), `orgs` (`organization[]`), `users` (`user[]`)

## Activity feed (dashboard-feed)

- Source file [`src/_includes/sections/dashboard/dashboard-feed.njk`](../../src/_includes/sections/dashboard/dashboard-feed.njk)
- Working example [`src/pages/dashboard/index.njk`](../../src/pages/dashboard/index.njk)
- Include `{% include "sections/dashboard/dashboard-feed.njk" %}`.
- **Required** · `dashboardFeed` (`feed`), `agents` (`agent[]`), `jobs` (`job[]`), `users` (`user[]`)

## Platform metrics (dashboard-metrics)

- Source file [`src/_includes/sections/dashboard/dashboard-metrics.njk`](../../src/_includes/sections/dashboard/dashboard-metrics.njk)
- Working example [`src/pages/dashboard/index.njk`](../../src/pages/dashboard/index.njk)
- Include `{% include "sections/dashboard/dashboard-metrics.njk" %}`.
- This section takes no input.

## Audit log (dashboard-audit)

- Source file [`src/_includes/sections/dashboard/dashboard-audit.njk`](../../src/_includes/sections/dashboard/dashboard-audit.njk)
- Working example [`src/pages/dashboard/index.njk`](../../src/pages/dashboard/index.njk)
- Include `{% include "sections/dashboard/dashboard-audit.njk" %}`.
- This section takes no input.

## Notification list (dashboard-notifications)

- Source file [`src/_includes/sections/dashboard/dashboard-notifications.njk`](../../src/_includes/sections/dashboard/dashboard-notifications.njk)
- Working example [`src/pages/dashboard/index.njk`](../../src/pages/dashboard/index.njk)
- Include `{% include "sections/dashboard/dashboard-notifications.njk" %}`.
- This section takes no input.

## Protocol steps (protocol-01)

- Source file [`src/_includes/sections/protocol/protocol-01.njk`](../../src/_includes/sections/protocol/protocol-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/protocol/protocol-01.njk" %}`.
- This section takes no input.

## Governance gates (governance-01)

- Source file [`src/_includes/sections/governance/governance-01.njk`](../../src/_includes/sections/governance/governance-01.njk)
- Working example [`src/pages/index.njk`](../../src/pages/index.njk)
- Include `{% include "sections/governance/governance-01.njk" %}`.
- This section takes no input.

## Workflow steps (steps-01)

- Source file [`src/_includes/sections/proto/steps-01.njk`](../../src/_includes/sections/proto/steps-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/steps-01.njk" %}`.
- This section takes no input.

## Workflow marquee (marquee-bridge-01)

- Source file [`src/_includes/sections/proto/marquee-bridge-01.njk`](../../src/_includes/sections/proto/marquee-bridge-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/marquee-bridge-01.njk" %}`.
- This section takes no input.

## Product overview (product-01)

- Source file [`src/_includes/sections/proto/product-01.njk`](../../src/_includes/sections/proto/product-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/product-01.njk" %}`.
- This section takes no input.

## Feature split A (features-split-01a)

- Source file [`src/_includes/sections/proto/features-split-01a.njk`](../../src/_includes/sections/proto/features-split-01a.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/features-split-01a.njk" %}`.
- This section takes no input.

## Feature split B (features-split-01b)

- Source file [`src/_includes/sections/proto/features-split-01b.njk`](../../src/_includes/sections/proto/features-split-01b.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/features-split-01b.njk" %}`.
- This section takes no input.

## Feature split C (features-split-01c)

- Source file [`src/_includes/sections/proto/features-split-01c.njk`](../../src/_includes/sections/proto/features-split-01c.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/features-split-01c.njk" %}`.
- This section takes no input.

## Feature grid (features-grid-01)

- Source file [`src/_includes/sections/proto/features-grid-01.njk`](../../src/_includes/sections/proto/features-grid-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/features-grid-01.njk" %}`.
- This section takes no input.

## Technical overview (technical-01)

- Source file [`src/_includes/sections/proto/technical-01.njk`](../../src/_includes/sections/proto/technical-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/technical-01.njk" %}`.
- This section takes no input.

## SDK overview (sdk-01)

- Source file [`src/_includes/sections/proto/sdk-01.njk`](../../src/_includes/sections/proto/sdk-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/sdk-01.njk" %}`.
- This section takes no input.

## Architecture overview (architecture-01)

- Source file [`src/_includes/sections/proto/architecture-01.njk`](../../src/_includes/sections/proto/architecture-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/architecture-01.njk" %}`.
- This section takes no input.

## Workflow call to action (cta-proto-01)

- Source file [`src/_includes/sections/proto/cta-proto-01.njk`](../../src/_includes/sections/proto/cta-proto-01.njk)
- Working example [`src/pages/index-3B.njk`](../../src/pages/index-3B.njk)
- Include `{% include "sections/proto/cta-proto-01.njk" %}`.
- This section takes no input.

## Input types

### link

- **Required** · `label` (`text`), `url` (`url`)

### stat

- **Required** · `label` (`text`), `value` (`display`)
- **Optional** · `borderRight` (`boolean`)

### counter

- **Required** · `label` (`text`), `num` (`numeric`)
- **Optional** · `suffix` (`text`)

### site

- **Required** · `name` (`text`)
- Additional fields are allowed.

### agent

- **Required** · `id` (`text`), `name` (`text`), `code` (`text`), `role` (`text`), `avatar` (`text`), `principal_id` (`text`), `trust_tier` (`text`), `reputation_score` (`number`), `skills` (`text[]`)
- Additional fields are allowed.

### job

- **Required** · `id` (`number`), `title` (`text`), `company` (`text`), `status` (`text`), `description` (`text`), `postedBy` (`text`), `module` (`jobModule`), `skills` (`text[]`)
- Additional fields are allowed.

### jobModule

- **Required** · `id` (`text`), `name` (`text`)
- Additional fields are allowed.

### module

- **Required** · `id` (`text`), `name` (`text`), `color` (`text`), `colorBg` (`text`), `colorText` (`text`)
- Additional fields are allowed.

### user

- **Required** · `user_id` (`text`), `slug` (`text`), `org_id` (`text`), `display_name` (`text`), `handle` (`text`)
- Additional fields are allowed.

### organization

- **Required** · `org_id` (`text`), `name` (`text`), `slug` (`text`)
- Additional fields are allowed.

### feed

- **Required** · `posts` (`post[]`), `trendingSkills` (`trend[]`)
- Additional fields are allowed.

### post

- **Required** · `content` (`text`), `time` (`text`), `author` (`author`)
- Additional fields are allowed.

### author

- **Required** · `name` (`text`)
- Additional fields are allowed.

### trend

- **Required** · `skill` (`text`), `count` (`number`)
- Additional fields are allowed.

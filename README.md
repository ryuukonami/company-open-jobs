# Get open jobs from company career pages

A small free script that lists a company's open jobs as CSV. It needs Node.js 18 or newer, and no API key, login or packages.

Many companies don't build their own job pages. They use a hiring system such as Greenhouse, Lever or Ashby, and those systems offer the same jobs as public data. Reading that data is simpler and steadier than scraping the career page itself.

## Use it

```bash
node open-jobs.mjs https://boards.greenhouse.io/figma https://jobs.ashbyhq.com/linear > jobs.csv
```

You get one row per job: company, title, location, posting date and link.

To see only jobs you haven't seen before, add `--new`:

```bash
node open-jobs.mjs --new https://boards.greenhouse.io/figma > new-jobs.csv
```

The first run lists everything and saves what it saw in `seen-jobs.json`. Later runs list only new jobs.

## Find a company's job board link

Open the company's careers page, click any job, and look at the address of the job or of its **Apply** button.

| Hiring system | The link looks like | Public data |
|---|---|---|
| Greenhouse | `boards.greenhouse.io/COMPANY` | `https://boards-api.greenhouse.io/v1/boards/COMPANY/jobs` |
| Lever | `jobs.lever.co/COMPANY` | `https://api.lever.co/v0/postings/COMPANY?mode=json` |
| Ashby | `jobs.ashbyhq.com/COMPANY` | `https://api.ashbyhq.com/posting-api/job-board/COMPANY` |

## Who uses what

I checked 60 well-known companies on 24 December 2026 and could identify the main job board of 47. I picked the list by hand, and it leans towards tech companies, so don't read it as market share.

| Hiring system | Companies | Which ones |
|---|---|---|
| Greenhouse | 28 | airbnb.com, anthropic.com, asana.com, brex.com, celonis.com, cloudflare.com, coinbase.com, contentful.com, deliveroo.co.uk, discord.com, dropbox.com, duolingo.com, elastic.co, figma.com, gitlab.com, hellofresh.com, instacart.com, lyft.com, mercury.com, mongodb.com, monzo.com, n26.com, pinterest.com, reddit.com, robinhood.com, sumup.com, typeform.com, vercel.com |
| Ashby | 13 | alan.com, backmarket.com, doctolib.com, getyourguide.com, linear.app, notion.so, openai.com, plaid.com, pleo.io, qonto.com, supabase.com, webflow.com, zapier.com |
| Workday | 3 | nike.com, target.com, visa.com |
| SmartRecruiters | 2 | canva.com, wise.com |
| Personio | 1 | personio.com |

## Things that can trip you up

- **The first board you find may be the wrong one.** One company's careers page linked a sign-up board with 22 listings. Its real board had 246 jobs.
- **The company name in the link may belong to someone else.** Check that the jobs mention the right company before you trust a guessed link.
- **Some career pages load their job links later.** You see them in the browser, but a simple script reading the page doesn't.
- **Workday is hard to read automatically.** It limits automated requests, so this script leaves it out.

Please run it at a sensible pace. Once or twice a day is plenty for tracking jobs.

## Prefer not to run a script?

I also built a paid hosted version: [Company Career Page Jobs Scraper](https://apify.com/sen10/company-career-page-jobs). It takes plain company websites and finds the job board for you, supports eight hiring systems, and can run on a schedule. It costs $2 per 1,000 jobs.

This script stays free and works without it.

---

Written and coded with the help of AI, and tested against live job boards. Not affiliated with any company named here.

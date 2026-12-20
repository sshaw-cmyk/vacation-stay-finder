# Vacation Stay Finder

Plan a group vacation stay in one place:

- Enter the destination, a spot to stay near, dates, guests, bedrooms, beds, baths and a nightly budget.
- One click opens **VRBO, Airbnb, Booking.com, Expedia, Hotels.com, Google Hotels, Marriott, Hilton and Hyatt** with the search already filled in.
- A **group shortlist** lets family and friends paste listings they like and vote. The most-voted places rise to the top.
- **Save as group trip** shares your trip details with everyone who opens the site.
- **Flexible dates** lists every stay of your trip length within a date window. Your group types in the best price found for each, and the cheapest dates are highlighted.

## What's in this project

| File | What it does |
|---|---|
| `index.html` | The whole app: page, styles and browser code |
| `api/listings.js` | Saves, lists and removes shortlist places |
| `api/votes.js` | Saves each person's votes |
| `api/trip.js` | Saves the shared group trip |
| `api/prices.js` | Saves the prices your group finds for each flexible date option |
| `api/_store.js` | Connects to the database (not a page of its own) |
| `package.json` | Lists the one library the server code needs |

---

## Step 1: Put it on GitHub

**Option A: in the browser (no tools needed)**

1. Sign in at [github.com](https://github.com) and click **New repository**.
2. Name it, for example `vacation-stay-finder`, and click **Create repository**.
3. Click **uploading an existing file**.
4. Unzip this project. Drag **everything inside the folder** into the upload box, including the `api` folder and the hidden `.gitignore` file.
5. Click **Commit changes**.

**Option B: from a terminal**

```bash
cd stay-finder
git init
git add .
git commit -m "Vacation stay finder"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/vacation-stay-finder.git
git push -u origin main
```

## Step 2: Deploy on Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New… → Project**, then **Import** your `vacation-stay-finder` repository.
3. Leave every setting as it is (Framework preset: **Other**, no build command). Click **Deploy**.

Your site is now live at a `….vercel.app` address. The search buttons work right away. Until you finish Step 3, the shortlist saves only on each person's own device.

## Step 3: Turn on the shared shortlist (free)

1. In your Vercel project, open the **Storage** tab.
2. Choose **Upstash for Redis** (it's in the Marketplace list), then **Create** a database. The free plan is plenty.
3. Connect it to this project when asked. Vercel adds the database's address and key to your project for you.
4. Open the **Deployments** tab, click **⋯** on the latest deployment and choose **Redeploy**.

Now everyone who opens your link sees the same shortlist, votes and group trip.

> The app reads `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` or `KV_REST_API_URL` / `KV_REST_API_TOKEN`, whichever Vercel adds.

### Optional: plan more than one trip

To start a fresh shortlist for a new trip, add an environment variable in **Settings → Environment Variables** named `TRIP_ID` with any value, such as `beach-2027`, and redeploy. Every trip's data is stored separately, so changing it back brings the old list back.

## Good to know

- **Anyone with the link can add, vote and remove places.** Share the link only with your group. There are no accounts. Each person types their name once and it's remembered on their device.
- **The search links follow each site's current web address format.** Sites sometimes change these or ignore a filter, most often kids' ages, bedroom counts or price. Check the filters once a site opens. The link builders are in `index.html`, in the `SITES` list.
- **Prices and availability come from the booking sites.** This app doesn't pull listings itself, because VRBO and Airbnb don't offer that to outside apps.

## Run it on your own computer (optional)

```bash
npm install
npx vercel dev
```

Then open http://localhost:3000. To use the shared shortlist locally, run `npx vercel env pull` first to fetch your database keys.

console.log("Auto Apply Script Injected");
alert("Auto Apply Bot is running!");
const puppeteer = require("puppeteer");
const fs = require("fs");

async function startBot(filters) {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null
  });

  const page = await browser.newPage();
  await page.goto("https://www.linkedin.com/login");

  // Manual login required
  console.log("Please login manually...");
  await page.waitForTimeout(30000);

  await page.goto(
    `https://www.linkedin.com/jobs/search/?keywords=${filters.keyword}&location=${filters.location}`
  );

  await page.waitForTimeout(5000);

  const jobs = await page.$$(".job-card-container");

  for (let job of jobs) {
    await job.click();
    await page.waitForTimeout(3000);

    const easyApply = await page.$("button.jobs-apply-button");
    if (easyApply) {
      await easyApply.click();
      await page.waitForTimeout(2000);

      const submit = await page.$("button[aria-label='Submit application']");
      if (submit) {
        await submit.click();
        saveAppliedJob(filters.keyword);
      }
    }
  }
}

function saveAppliedJob(job) {
  const data = fs.existsSync("db.json")
    ? JSON.parse(fs.readFileSync("db.json"))
    : [];

  data.push({ job, date: new Date() });
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
}

module.exports = { startBot };

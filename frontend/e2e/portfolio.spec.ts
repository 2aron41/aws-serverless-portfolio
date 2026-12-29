import { test, expect, type Page } from "@playwright/test";

const endpoint = "**/inquiries";

async function fillContact(page: Page) {
  await page.locator("#inquiry-name").fill("Portfolio Tester");

  await page.locator("#inquiry-email").fill(
    "tester@example.com"
  );

  await page.locator("#inquiry-message").fill(
    "This is an automated portfolio test message."
  );
}

test.beforeEach(async ({ page }) => {
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());

    if (url.origin === "http://127.0.0.1:43921") {
      await route.continue();
    } else {
      await route.abort();
    }
  });
});

test("01 - Homepage loads successfully", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);

  await expect(page.locator("h1")).toContainText("Aaron");

  await expect(page.locator("#caption")).toContainText(
    "Ntim-Gyakari"
  );
});

test("02 - Navigation works", async ({ page }) => {
  await page.goto("/");

  await page.locator('nav a[href="#work"]').click();

  await expect(page).toHaveURL(/#work$/);

  await page.locator('nav a[href="#about"]').click();

  await expect(page).toHaveURL(/#about$/);
});

test("03 - Glass sphere animates", async ({ page }) => {
  await page.goto("/");

  const sphere = page.locator("canvas");

  await expect(sphere).toBeVisible();

  const first = await sphere.evaluate(
    (canvas: HTMLCanvasElement) => canvas.toDataURL()
  );

  await expect.poll(async () => {
    return sphere.evaluate(
      (canvas: HTMLCanvasElement) => canvas.toDataURL()
    );
  }).not.toBe(first);
});

test("04 - Sphere pause and resume work", async ({ page }) => {
  await page.goto("/");

  const button = page.locator("#motion");

  await expect(button).toHaveAttribute(
    "aria-label", "Pause animation"
  );

  await button.click();

  await expect(button).toHaveAttribute(
    "aria-label", "Play animation"
  );

  await button.click();

  await expect(button).toHaveAttribute(
    "aria-label", "Pause animation"
  );
});

test("05 - Glass plates animate", async ({ page }) => {
  await page.goto("/");

  const plates = page.locator("figure i");

  await expect(plates).toHaveCount(3);

  await page.locator("figure").scrollIntoViewIfNeeded();

  const plate = plates.first();

  await expect.poll(async () => {
    return plate.evaluate(el => el.style.transform);
  }).not.toBe("");

  const first = await plate.evaluate(
    el => el.style.transform
  );

  await expect.poll(async () => {
    return plate.evaluate(el => el.style.transform);
  }).not.toBe(first);
});

test("06 - Architecture controls work", async ({ page }) => {
  await page.goto("/");

  const buttons = page.locator("#steps button");

  await expect(buttons).toHaveCount(4);

  const expected = [
    "CloudFront",
    "GitHub Actions",
    "CloudWatch",
    "Lambda",
  ];

  for (let i = 0; i < expected.length; i++) {
    await buttons.nth(i).click();

    await expect(buttons.nth(i)).toHaveAttribute(
      "aria-pressed", "true"
    );

    await expect(page.locator("#panel")).toContainText(
      expected[i]
    );
  }
});

test("07 - Professional content exists", async ({ page }) => {
  await page.goto("/");

  const content = [
    "Help Desk Assistant",
    "University of Connecticut",
    "Technical skills",
    "AgentEmu",
    "Swap & Sell",
    "Terraform",
    "Ghana",
  ];

  for (const text of content) {
    await expect(page.locator("body")).toContainText(text);
  }
});

test("08 - Resume PDF is downloadable", async ({ page }) => {
  await page.goto("/");

  const link = page.locator(".resume-download");

  await expect(link).toHaveAttribute("href", "/resume.pdf");

  await expect(link).toHaveAttribute(
    "download", "Aaron-Ntim-Gyakari-Resume.pdf"
  );

  const response = await page.request.get("/resume.pdf");

  expect(response.status()).toBe(200);

  expect(response.headers()["content-type"]).toContain(
    "application/pdf"
  );

  const pdf = await response.body();

  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.length).toBeGreaterThan(1000);
});

test("09 - Professional links are correct", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.locator('.professional-links a[href*="linkedin.com"]')
  ).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/aaronntimgyakari/"
  );

  await expect(
    page.locator('.professional-links a[href*="github.com"]')
  ).toHaveAttribute(
    "href",
    "https://github.com/2aron41"
  );

  await expect(
    page.locator('.professional-links a[href^="mailto:"]')
  ).toHaveAttribute(
    "href",
    "mailto:antimkari@gmail.com"
  );
});

test("10 - Mobile and tablet layouts fit", async ({ page }) => {
  await page.goto("/");

  for (const width of [375, 390, 430, 768, 1024]) {
    await page.setViewportSize({
      width,
      height: 850,
    });

    await expect.poll(async () => {
      return page.evaluate(
        () => document.documentElement.scrollWidth <=
              window.innerWidth + 1
      );
    }).toBe(true);

    await expect(page.locator("h1")).toBeVisible();
  }
});

test("11 - Invalid contact submission blocked", async ({ page }) => {
  let requests = 0;

  await page.route(endpoint, async route => {
    requests++;
    await route.abort();
  });

  await page.goto("/");

  await page.locator("#inquiry-submit").click();

  const valid = await page.locator("#inquiry-form").evaluate(
    (form: HTMLFormElement) => form.checkValidity()
  );

  expect(valid).toBe(false);
  expect(requests).toBe(0);
});

test("12 - Successful contact submission", async ({ page }) => {
  let requests = 0;
  let payload: unknown;

  await page.route(endpoint, async route => {
    requests++;
    payload = route.request().postDataJSON();

    await route.fulfill({
      status: 202,
      contentType: "application/json",
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ message: "Inquiry received." }),
    });
  });

  await page.goto("/");

  await fillContact(page);

  await page.locator("#inquiry-submit").click();

  await expect(page.locator("#inquiry-status")).toContainText(
    "Message received"
  );

  expect(requests).toBe(1);

  expect(payload).toEqual({
    name: "Portfolio Tester",
    email: "tester@example.com",
    message: "This is an automated portfolio test message.",
  });

  await expect(page.locator("#inquiry-name")).toHaveValue("");
});

test("13 - Duplicate submissions blocked", async ({ page }) => {
  let requests = 0;

  await page.route(endpoint, async route => {
    requests++;

    await route.fulfill({
      status: 202,
      contentType: "application/json",
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: "{}",
    });
  });

  await page.goto("/");

  await fillContact(page);
  await page.locator("#inquiry-submit").click();

  await expect(page.locator("#inquiry-status")).toContainText(
    "Message received"
  );

  await fillContact(page);
  await page.locator("#inquiry-submit").click();

  await expect(page.locator("#inquiry-status")).toContainText(
    "Please wait"
  );

  expect(requests).toBe(1);
});

test("14 - Network failures handled safely", async ({ page }) => {
  await page.route(endpoint, route => route.abort());

  await page.goto("/");

  await fillContact(page);

  await page.locator("#inquiry-submit").click();

  await expect(page.locator("#inquiry-status")).toContainText(
    "Could not confirm"
  );

  await expect(page.locator("#inquiry-submit")).toBeEnabled();

  await expect(page.locator("#inquiry-name")).toHaveValue(
    "Portfolio Tester"
  );
});

test("15 - Reduced motion accessibility", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "reduce",
  });

  await page.goto("/");

  await expect(page.locator("#motion")).toHaveAttribute(
    "aria-label", "Play animation"
  );

  await expect(page.locator("#floatControl")).toHaveText(
    "Play plates"
  );

  await expect(page.locator("#about")).toBeVisible();

  await expect(page.locator("#inquiry-form")).toBeVisible();
});

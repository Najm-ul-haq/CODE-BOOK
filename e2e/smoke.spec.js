import { test, expect } from "@playwright/test";

test.describe("Site Smoke Tests", () => {
  test("homepage loads successfully and displays title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/CODEBOOK/i);
  });

  test("contact device scrub zooms out and reveals the app box", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#contact");
    await page.locator(".device-contact").waitFor();

    await page.evaluate(() => {
      const contact = document.querySelector(".device-contact");
      if (!contact) return;
      window.scrollTo({
        top: contact.offsetTop + contact.offsetHeight * 0.8,
        behavior: "instant",
      });
    });

    await expect
      .poll(() =>
        page.locator(".device-contact__laptop-scaler").evaluate((el) => {
          return getComputedStyle(el).transform;
        }),
      )
      .not.toBe("none");

    await expect
      .poll(() =>
        page.locator(".device-contact__laptop-card").evaluate((el) => {
          return getComputedStyle(el).opacity;
        }),
      )
      .toBe("1");
  });

  test("contact mockups cover the full viewport at the settled state", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#contact");
    await page.locator(".device-contact").waitFor();

    await page.evaluate(() => {
      const contact = document.querySelector(".device-contact");
      if (!contact) return;
      window.scrollTo({
        top: contact.offsetTop + contact.offsetHeight,
        behavior: "instant",
      });
    });

    await expect
      .poll(() =>
        page.locator(".device-contact__laptop-scaler").evaluate((el) => {
          const transform = new DOMMatrix(getComputedStyle(el).transform);
          return transform.a;
        }),
      )
      .toBeCloseTo(1, 2);


    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  });

  test("products page lists cards in newest-first order", async ({ page }) => {
    await page.goto("/products");
    const header = page.locator(".projects-header__title");
    await expect(header).toBeVisible();
    await expect(header).toHaveText(/PRODUCTS/i);
    await expect(page.locator(".project-card__name")).toHaveText([
      "Lightning",
      "Next Station",
      "Zaroorat",
    ]);
  });

  test("product groups snap to the next box after a small wheel scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/products");
    await page.locator(".projects-flythrough-track").waitFor();

    await page.mouse.wheel(0, 120);

    const zaroorat = page.getByRole("link", {
      name: "View Zaroorat project details",
    });
    await expect
      .poll(() =>
        zaroorat.evaluate(
          (el) =>
            getComputedStyle(el.closest(".project-panel-wrapper")).opacity,
        ),
      )
      .toBe("1");

    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(500);
  });

  test("product cards open their matching detail pages", async ({ page }) => {
    const products = [
      { id: "lightning", name: "Lightning" },
      { id: "next-station", name: "Next Station" },
      { id: "zaroorat", name: "Zaroorat" },
    ];

    for (let index = 0; index < products.length; index += 1) {
      const product = products[index];
      await page.goto("/products");
      await page.locator(".projects-flythrough-track").waitFor();
      await page.evaluate(
        ({ i, total }) => {
          const track = document.querySelector(".projects-flythrough-track");
          const sticky = document.querySelector(".projects-flythrough-sticky");
          if (!track || !sticky) return;
          const groupSize = window.innerWidth <= 820 ? 1 : 2;
          const totalGroups = Math.ceil(total / groupSize);
          const totalTransitions = Math.max(totalGroups - 1, 1);
          const groupIndex = Math.floor(i / groupSize);
          const trackTop = window.scrollY + track.getBoundingClientRect().top;
          const scrollRange = Math.max(
            track.offsetHeight - sticky.offsetHeight,
            0,
          );
          const ratio = totalGroups > 1 ? groupIndex / totalTransitions : 0;
          window.scrollTo({
            top: trackTop + scrollRange * ratio,
            behavior: "instant",
          });
        },
        { i: index, total: products.length },
      );
      const cardLink = page.getByRole("link", {
        name: `View ${product.name} project details`,
      });
      await expect
        .poll(() =>
          cardLink.evaluate(
            (el) =>
              getComputedStyle(el.closest(".project-panel-wrapper")).opacity,
          ),
        )
        .toBe("1");
      await cardLink.click();
      await expect(page).toHaveURL(`/projects/${product.id}`);
      await expect(
        page.locator(".project-detail__hero-title h1"),
      ).toBeVisible();
    }
  });

  test("Lightning detail includes capabilities and repository status", async ({
    page,
  }) => {
    await page.goto("/projects/lightning");
    await expect(
      page.getByRole("heading", { name: "Lightning", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("KEY CAPABILITIES")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Get Lightning" }),
    ).toBeVisible();
    const repositoryLink = page.getByRole("link", {
      name: "Explore Lightning on GitHub (opens in a new tab)",
    });
    await expect(repositoryLink).toHaveAttribute(
      "href",
      "https://github.com/Najm-ul-haq/lightning/releases/tag/v1.0.0-rc.15?utm_source=chatgpt.com",
    );
    await expect(repositoryLink).toHaveAttribute("target", "_blank");
    const detailSections = page.locator(".project-detail__content > *");
    await expect(detailSections.nth(0)).toHaveClass(/project-detail__lead/);
    await expect(detailSections.nth(1)).toHaveClass(
      /project-detail__repository/,
    );
    await expect(detailSections.nth(2)).toHaveClass(
      /project-detail__information/,
    );
    await expect(page.locator(".project-detail__image")).toHaveAttribute(
      "src",
      "/Ligthening.webp",
    );
  });

  test("Lightning image loads and fits mobile, tablet, and desktop viewports", async ({
    page,
  }) => {
    await page.goto("/projects/lightning");
    const image = page.locator(".project-detail__image");
    await expect
      .poll(() => image.evaluate((element) => element.naturalWidth))
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        image.evaluate((element) => getComputedStyle(element).objectFit),
      )
      .toBe("cover");
    await expect(page.locator(".project-detail__repository")).toBeVisible();
    const introToRepositoryGap = await page.evaluate(() => {
      const introduction = document
        .querySelector(".project-detail__description")
        .getBoundingClientRect();
      const repository = document
        .querySelector(".project-detail__repository")
        .getBoundingClientRect();
      return repository.top - introduction.bottom;
    });
    expect(introToRepositoryGap).toBeLessThan(80);

    await page.goto("/products");
    const cardImages = page.locator(".project-card__img");
    await expect
      .poll(() =>
        cardImages.evaluateAll((images) =>
          images.map((image) => getComputedStyle(image).objectFit),
        ),
      )
      .toEqual(["cover", "cover", "cover"]);
    await expect
      .poll(() =>
        cardImages.evaluateAll((images) =>
          images.every((image) => {
            const box = image
              .closest(".project-card-image")
              ?.getBoundingClientRect();
            const rect = image.getBoundingClientRect();
            return (
              image.complete &&
              image.naturalWidth > 0 &&
              Boolean(box) &&
              Math.abs(rect.width - box.width) <= 1 &&
              Math.abs(rect.height - box.height) <= 1
            );
          }),
        ),
      )
      .toBe(true);

    await page.goto("/projects/lightning");
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });
});

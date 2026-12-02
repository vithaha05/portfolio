import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { apps } from "../../src/data/apps";
import { profile } from "../../src/data/profile";
import { projects } from "../../src/data/projects";
import { siteConfig } from "../../src/data/site";
import { skillCategories } from "../../src/data/skills";
import {
  getShortHash,
  TIMELINE_BRANCH_LIST,
  timelineCommits,
} from "../../src/data/timeline";

const SCREENSHOT_DIR = path.join(process.cwd(), "tests", "e2e", "screenshots");

interface Telemetry {
  consoleErrors: string[];
  consoleWarnings: string[];
  pageErrors: string[];
  externalFontRequests: string[];
}

function attachTelemetry(page: Page, baseURL: string): Telemetry {
  const telemetry: Telemetry = {
    consoleErrors: [],
    consoleWarnings: [],
    pageErrors: [],
    externalFontRequests: [],
  };

  const baseOrigin = new URL(baseURL).origin;

  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error") {
      telemetry.consoleErrors.push(text);
    } else if (msg.type() === "warning") {
      telemetry.consoleWarnings.push(text);
    }
  });

  page.on("pageerror", (err) => {
    telemetry.pageErrors.push(err.message);
  });

  page.on("request", (req) => {
    const url = req.url();
    const isGoogleFonts =
      url.includes("fonts.googleapis.com") || url.includes("fonts.gstatic.com");
    const isExternalFont =
      req.resourceType() === "font" &&
      !url.startsWith(baseOrigin) &&
      !url.startsWith("data:");

    if (isGoogleFonts || isExternalFont) {
      telemetry.externalFontRequests.push(`${req.resourceType()}: ${url}`);
    }
  });

  return telemetry;
}

function assertCleanTelemetry(telemetry: Telemetry) {
  expect(telemetry.pageErrors, "Uncaught page errors").toEqual([]);
  expect(telemetry.consoleErrors, "Console errors").toEqual([]);
  const hydrationWarnings = telemetry.consoleWarnings.filter((w) =>
    /hydrat/i.test(w)
  );
  expect(hydrationWarnings, "Hydration warnings").toEqual([]);
  expect(telemetry.consoleWarnings, "Console warnings").toEqual([]);
}

async function assertNoSeriousAxeViolations(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  );
  expect(
    blocking,
    `Axe serious/critical violations on ${contextLabel}: ${JSON.stringify(
      blocking.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => n.html),
      })),
      null,
      2
    )}`
  ).toEqual([]);
}

async function openAppByDoubleClick(page: Page, shortTitle: string, title: string) {
  const icon = page
    .getByRole("list", { name: "Desktop shortcuts" })
    .getByRole("listitem")
    .filter({ hasText: shortTitle })
    .first();
  await icon.dblclick();
  const dialog = page.getByRole("dialog", { name: title });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe("Vithaha.OS Desktop E2E", () => {
  test("1. Desktop icons render, double-click opens each app, and taskbar shows open buttons", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const desktop = page.getByRole("main", { name: "Vithaha.OS Desktop" });
    await expect(desktop).toBeVisible();

    // Wait for auto-opened default window if any, then close all so desktop shot is clean
    const defaultDialog = page.getByRole("dialog", { name: apps[0].title });
    await expect(defaultDialog).toBeVisible();
    await page
      .getByRole("button", { name: `Close ${apps[0].title}` })
      .click();
    await expect(defaultDialog).toBeHidden();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "01-desktop.png"),
      fullPage: true,
    });
    await assertNoSeriousAxeViolations(page, "Desktop");

    const shortcuts = page
      .getByRole("list", { name: "Desktop shortcuts" })
      .getByRole("listitem");
    await expect(shortcuts).toHaveCount(apps.length);

    const openAppsNav = page.locator('nav[aria-label="Open applications"]');

    for (const app of apps) {
      const icon = shortcuts.filter({ hasText: app.shortTitle }).first();
      await expect(icon).toBeVisible();

      const dialog = await openAppByDoubleClick(page, app.shortTitle, app.title);
      await expect(
        openAppsNav.locator(`button[title="${app.title}"]`)
      ).toBeVisible();

      // Verify focus moved into the opened dialog
      await expect(dialog).toBeFocused();

      // Wait briefly for lazy-loaded content and entrance animation to settle before screenshot
      await expect(dialog).not.toContainText("Loading application...");
      await expect
        .poll(() =>
          dialog.evaluate((el) => Number(getComputedStyle(el).opacity))
        )
        .toBe(1);
      await assertNoSeriousAxeViolations(page, `App: ${app.id}`);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `app-${app.id}.png`),
      });

      await page.getByRole("button", { name: `Close ${app.title}` }).click();
      await expect(dialog).toBeHidden();

      // Verify focus returns to the desktop shortcut on close
      await expect(
        page.locator(`[data-app-shortcut="${app.id}"]`)
      ).toBeFocused();
    }

    assertCleanTelemetry(telemetry);
  });

  test("2. Window manager: focus stacking, viewport-constrained drag, resize, minimize/restore, maximize/restore, close", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const dashboardApp = apps.find((a) => a.id === "dashboard")!;
    const contactApp = apps.find((a) => a.id === "contact")!;

    const dashDialog = page.getByRole("dialog", { name: dashboardApp.title });
    await expect(dashDialog).toBeVisible();

    const contactDialog = await openAppByDoubleClick(
      page,
      contactApp.shortTitle,
      contactApp.title
    );

    // Focus stacking: contact was opened last so its z-index > dashboard
    const getZ = (el: Element) =>
      Number(getComputedStyle(el.parentElement ?? el).zIndex);
    const zDash1 = await dashDialog.evaluate(getZ);
    const zContact1 = await contactDialog.evaluate(getZ);
    expect(zContact1).toBeGreaterThan(zDash1);

    // Move contact slightly right so both windows have exposed areas for focus stacking
    const contactTitlebar = contactDialog.locator("h2", {
      hasText: contactApp.title,
    });
    const initContactBox = (await contactTitlebar.boundingBox())!;
    await page.mouse.move(initContactBox.x + 40, initContactBox.y + 10);
    await page.mouse.down();
    await page.mouse.move(820, 120, { steps: 6 });
    await page.mouse.up();

    // Focus stacking: click uncovered part of dashboard to bring it forward, then click uncovered part of contact
    const dashBox = (await dashDialog.boundingBox())!;
    await page.mouse.click(dashBox.x + 12, dashBox.y + 60);
    const zDash2 = await dashDialog.evaluate(getZ);
    expect(zDash2).toBeGreaterThan(zContact1);

    const movedContactBox = (await contactDialog.boundingBox())!;
    await page.mouse.click(
      movedContactBox.x + movedContactBox.width - 20,
      movedContactBox.y + 80
    );
    const zContact2 = await contactDialog.evaluate(getZ);
    expect(zContact2).toBeGreaterThan(zDash2);

    // Drag contact window to extreme top-left and bottom-right edges; assert it stays inside viewport
    const cBox = (await contactTitlebar.boundingBox())!;
    await page.mouse.move(cBox.x + 40, cBox.y + 10);
    await page.mouse.down();
    await page.mouse.move(-300, -300, { steps: 6 });
    await page.mouse.up();

    const topLeftBox = (await contactDialog.boundingBox())!;
    expect(topLeftBox.x).toBeGreaterThanOrEqual(0);
    expect(topLeftBox.y).toBeGreaterThanOrEqual(0);

    const cBox2 = (await contactTitlebar.boundingBox())!;
    await page.mouse.move(cBox2.x + 40, cBox2.y + 10);
    await page.mouse.down();
    await page.mouse.move(2200, 1800, { steps: 6 });
    await page.mouse.up();

    const vp = page.viewportSize()!;
    const bottomRightBox = (await contactDialog.boundingBox())!;
    expect(bottomRightBox.x + bottomRightBox.width).toBeLessThanOrEqual(
      vp.width
    );
    expect(bottomRightBox.y + bottomRightBox.height).toBeLessThanOrEqual(
      vp.height - 40
    );

    // Move contact back near center and test corner resize handle
    const cBox3 = (await contactTitlebar.boundingBox())!;
    await page.mouse.move(cBox3.x + 40, cBox3.y + 10);
    await page.mouse.down();
    await page.mouse.move(250, 120, { steps: 6 });
    await page.mouse.up();

    const beforeResize = (await contactDialog.boundingBox())!;
    const resizeHandle = page.getByRole("button", {
      name: `Resize ${contactApp.title}`,
    });
    const rBox = (await resizeHandle.boundingBox())!;
    await page.mouse.move(rBox.x + rBox.width / 2, rBox.y + rBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(rBox.x + 90, rBox.y + 70, { steps: 6 });
    await page.mouse.up();

    const afterResize = (await contactDialog.boundingBox())!;
    expect(afterResize.width).toBeGreaterThan(beforeResize.width + 40);
    expect(afterResize.height).toBeGreaterThan(beforeResize.height + 30);

    // Minimize & restore from taskbar
    await page
      .getByRole("button", { name: `Minimize ${contactApp.title}` })
      .click();
    await expect(contactDialog).toBeHidden();

    const taskbarBtn = page
      .locator('nav[aria-label="Open applications"]')
      .locator(`button[title="${contactApp.title}"]`);
    await expect(taskbarBtn).toBeVisible();
    await taskbarBtn.click();
    await expect(contactDialog).toBeVisible();

    // Maximize & restore
    await page
      .getByRole("button", { name: `Maximize ${contactApp.title}` })
      .click();
    const maxBox = (await contactDialog.boundingBox())!;
    expect(maxBox.x).toBe(0);
    expect(maxBox.y).toBe(0);
    expect(maxBox.width).toBe(vp.width);
    expect(maxBox.height).toBe(vp.height - 40);

    await page
      .getByRole("button", { name: `Restore ${contactApp.title}` })
      .click();
    const restoredBox = (await contactDialog.boundingBox())!;
    expect(restoredBox.width).toBeLessThan(vp.width);

    // Close
    await page.getByRole("button", { name: `Close ${contactApp.title}` }).click();
    await expect(contactDialog).toBeHidden();
    await expect(taskbarBtn).toBeHidden();

    assertCleanTelemetry(telemetry);
  });

  test("3. Start menu: opens, lists all apps, verifies external links, closes on Escape and outside click", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const startBtn = page.locator('button[data-start-button="true"]');
    await startBtn.click();

    const menu = page.getByRole("menu", { name: "Start menu" });
    await expect(menu).toBeVisible();

    for (const app of apps) {
      await expect(
        menu.getByRole("menuitem", { name: new RegExp(app.shortTitle) })
      ).toBeVisible();
    }

    await expect(menu.getByRole("menuitem", { name: "Email" })).toHaveAttribute(
      "href",
      `mailto:${profile.contact.email}`
    );
    await expect(menu.getByRole("menuitem", { name: "GitHub" })).toHaveAttribute(
      "href",
      profile.contact.github
    );
    await expect(
      menu.getByRole("menuitem", { name: "LinkedIn" })
    ).toHaveAttribute("href", profile.contact.linkedin);

    await expect
      .poll(() =>
        menu.evaluate((el) =>
          Number(getComputedStyle(el.parentElement ?? el).opacity)
        )
      )
      .toBe(1);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "02-start-menu.png"),
    });
    await assertNoSeriousAxeViolations(page, "Start Menu");

    // Closes on Escape
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();

    // Closes on outside click
    await startBtn.click();
    await expect(menu).toBeVisible();
    await page.mouse.click(900, 120);
    await expect(menu).toBeHidden();

    assertCleanTelemetry(telemetry);
  });

  test("4. Dashboard: reflows grid column count on resize and quick-launch tiles open target apps", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const dashboardApp = apps.find((a) => a.id === "dashboard")!;
    const dashDialog = page.getByRole("dialog", { name: dashboardApp.title });
    await expect(dashDialog).toBeVisible();

    const bentoGrid = dashDialog.locator(`[aria-label="${dashboardApp.title}"] > div`);
    await expect(bentoGrid).toBeVisible();

    const getColumnCount = async () =>
      bentoGrid.evaluate((el) => {
        const template = getComputedStyle(el).gridTemplateColumns;
        return template.trim().split(/\s+/).length;
      });

    // Wide default (780px -> 3 columns)
    expect(await getColumnCount()).toBe(3);

    // Resize narrow (< 500px -> 1 column)
    const resizeHandle = page.getByRole("button", {
      name: `Resize ${dashboardApp.title}`,
    });
    const rBox = (await resizeHandle.boundingBox())!;
    await page.mouse.move(rBox.x + rBox.width / 2, rBox.y + rBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(rBox.x - 360, rBox.y, { steps: 8 });
    await page.mouse.up();

    await expect.poll(getColumnCount).toBe(1);

    // Resize wide again (> 700px -> 3 columns)
    const rBoxNarrow = (await resizeHandle.boundingBox())!;
    await page.mouse.move(
      rBoxNarrow.x + rBoxNarrow.width / 2,
      rBoxNarrow.y + rBoxNarrow.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(rBoxNarrow.x + 360, rBoxNarrow.y, { steps: 8 });
    await page.mouse.up();

    await expect.poll(getColumnCount).toBe(3);

    // Quick-launch tiles open Projects, Timeline, and Contact
    for (const targetId of ["projects", "timeline", "contact"]) {
      const targetApp = apps.find((a) => a.id === targetId)!;
      await dashDialog
        .getByRole("button", { name: new RegExp(targetApp.shortTitle) })
        .first()
        .click();
      await expect(
        page.getByRole("dialog", { name: targetApp.title })
      ).toBeVisible();
      await page.getByRole("button", { name: `Close ${targetApp.title}` }).click();
    }

    assertCleanTelemetry(telemetry);
  });

  test("5. Projects: category counts, filtering, detail pane, and keyboard navigation", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const projectsApp = apps.find((a) => a.id === "projects")!;
    const dialog = await openAppByDoubleClick(
      page,
      projectsApp.shortTitle,
      projectsApp.title
    );

    const sidebar = dialog.getByRole("complementary", {
      name: "Project categories",
    });
    const nonAcademicCount = projects.filter(
      (p) => p.category === "Non-Academic"
    ).length;
    const academicCount = projects.filter((p) => p.category === "Academic").length;

    await expect(sidebar.getByRole("button", { name: /All/ })).toContainText(
      String(projects.length)
    );
    await expect(
      sidebar.getByRole("button", { name: /Non-Academic/ })
    ).toContainText(String(nonAcademicCount));
    await expect(
      sidebar.getByRole("button", { name: /^Academic/ })
    ).toContainText(String(academicCount));

    // Filter Academic
    await sidebar.getByRole("button", { name: /^Academic/ }).click();
    for (const p of projects) {
      const card = dialog.locator("button", { hasText: p.title });
      if (p.category === "Academic") {
        await expect(card).toBeVisible();
      } else {
        await expect(card).toHaveCount(0);
      }
    }

    // Back to All and select first project
    await sidebar.getByRole("button", { name: /All/ }).click();
    const first = projects[0];
    const firstCard = dialog.locator("button", { hasText: first.title });
    await firstCard.click();

    const detail = dialog.getByRole("region", {
      name: `${first.title} details`,
    });
    await expect(detail).toBeVisible();
    await expect(detail).toContainText(first.problem);
    await expect(detail).toContainText(first.description);
    for (const tech of first.stack) {
      await expect(detail).toContainText(tech);
    }
    await expect(
      detail.getByRole("link", { name: /View on GitHub/i })
    ).toHaveAttribute("href", first.github);

    // Keyboard navigation: ArrowDown -> Enter -> Escape closes detail pane (not window)
    await firstCard.focus();
    await page.keyboard.press("ArrowDown");
    const second = projects[1];
    const secondCard = dialog.locator("button", { hasText: second.title });
    await expect(secondCard).toBeFocused();
    await page.keyboard.press("Enter");

    const secondDetail = dialog.getByRole("region", {
      name: `${second.title} details`,
    });
    await expect(secondDetail).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(secondDetail).toBeHidden();
    await expect(dialog).toBeVisible();

    assertCleanTelemetry(telemetry);
  });

  test("6. About tabs and Contact clipboard copy", async ({
    page,
    context,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/?boot=off");

    // About tabs
    const aboutApp = apps.find((a) => a.id === "about")!;
    const aboutDialog = await openAppByDoubleClick(
      page,
      aboutApp.shortTitle,
      aboutApp.title
    );

    const panel = aboutDialog.getByRole("tabpanel");
    await expect(panel).toContainText(profile.bio);

    await aboutDialog.getByRole("tab", { name: "Experience" }).click();
    await expect(panel).toContainText(profile.experience[0].organization);
    await expect(panel).toContainText(profile.experience[0].role);

    await aboutDialog.getByRole("tab", { name: "Skills" }).click();
    for (const cat of skillCategories) {
      await expect(panel).toContainText(cat.title);
      await expect(panel).toContainText(cat.skills[0]);
    }

    await aboutDialog.getByRole("tab", { name: "Activities" }).click();
    await expect(panel).toContainText(profile.activities[0].title);

    await aboutDialog.getByRole("tab", { name: "General" }).click();
    await expect(panel).toContainText(profile.education[0].degree);

    await page.getByRole("button", { name: `Close ${aboutApp.title}` }).click();

    // Contact copy button
    const contactApp = apps.find((a) => a.id === "contact")!;
    const contactDialog = await openAppByDoubleClick(
      page,
      contactApp.shortTitle,
      contactApp.title
    );

    const copyBtn = contactDialog.getByRole("button", {
      name: "Copy email address",
    });
    await copyBtn.click();
    await expect(copyBtn).toContainText("Copied");

    const clipboardText = await page.evaluate(() =>
      navigator.clipboard.readText()
    );
    expect(clipboardText).toBe(profile.contact.email);

    assertCleanTelemetry(telemetry);
  });

  test("7. Git Timeline: newest HEAD commit, filter chips, git-show detail panel, arrow-key nav, narrow-window reflow", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const timelineApp = apps.find((a) => a.id === "timeline")!;
    const dialog = await openAppByDoubleClick(
      page,
      timelineApp.shortTitle,
      timelineApp.title
    );

    await expect(dialog).not.toContainText("Loading application...");

    const sorted = [...timelineCommits].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate)
    );
    const newest = sorted[0];

    // SVG graph renders paths and nodes
    const svgPaths = dialog.locator("svg path");
    await expect(svgPaths.first()).toBeVisible();
    expect(await svgPaths.count()).toBeGreaterThanOrEqual(2);

    // Commit list is sorted newest -> oldest with HEAD marker on InsightsBricks AI
    const commitRows = dialog
      .getByRole("list", { name: "Git commit history" })
      .getByRole("listitem");
    await expect(commitRows).toHaveCount(sorted.length);
    await expect(commitRows.first()).toContainText(newest.title);
    await expect(commitRows.first()).toContainText(getShortHash(newest.id));
    await expect(commitRows.first()).toContainText("HEAD");

    // Filter chips work and show exact counts
    const filterGroup = dialog.getByRole("group", {
      name: "Filter timeline by branch",
    });
    for (const branch of TIMELINE_BRANCH_LIST) {
      const expectedCount = sorted.filter((c) => c.branch === branch.id).length;
      const chip = filterGroup.getByRole("button", {
        name: new RegExp(`^${branch.label}`),
      });
      await expect(chip).toContainText(String(expectedCount));
      await chip.click();
      await expect(commitRows).toHaveCount(expectedCount);
    }

    // Reset to all
    await filterGroup.getByRole("button", { name: /^all/ }).click();
    await expect(commitRows).toHaveCount(sorted.length);

    // Click first commit -> opens git show detail panel with green + highlights
    await commitRows.first().click();
    const detailPane = dialog.getByTestId("timeline-detail-pane");
    await expect(detailPane).toBeVisible();
    await expect(detailPane).toContainText(`git show ${getShortHash(newest.id)}`);
    await expect(detailPane).toContainText(newest.summary);
    for (const line of newest.details) {
      await expect(detailPane).toContainText(`+${line}`);
    }

    // Wide layout: detail panel is beside list (detailPane.x >= listPane.x + listPane.width - 2)
    const listPane = dialog.getByTestId("timeline-list-pane");
    const listWideBox = (await listPane.boundingBox())!;
    const detailWideBox = (await detailPane.boundingBox())!;
    expect(detailWideBox.x).toBeGreaterThanOrEqual(
      listWideBox.x + listWideBox.width - 2
    );

    // Resize narrow (< 640px) -> detail panel reflows below list
    const resizeHandle = page.getByRole("button", {
      name: `Resize ${timelineApp.title}`,
    });
    const rBox = (await resizeHandle.boundingBox())!;
    await page.mouse.move(rBox.x + rBox.width / 2, rBox.y + rBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(rBox.x - 240, rBox.y, { steps: 6 });
    await page.mouse.up();

    await expect
      .poll(async () => {
        const lBox = (await listPane.boundingBox())!;
        const dBox = (await detailPane.boundingBox())!;
        return dBox.y >= lBox.y + lBox.height - 2;
      })
      .toBe(true);

    // Resize back wide
    const rBox2 = (await resizeHandle.boundingBox())!;
    await page.mouse.move(rBox2.x + rBox2.width / 2, rBox2.y + rBox2.height / 2);
    await page.mouse.down();
    await page.mouse.move(rBox2.x + 240, rBox2.y, { steps: 6 });
    await page.mouse.up();

    // Keyboard navigation: focus first commit, ArrowDown -> Enter selects second commit, Escape closes detail
    await commitRows.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(commitRows.nth(1)).toBeFocused();
    await page.keyboard.press("Enter");

    const secondCommit = sorted[1];
    await expect(detailPane).toContainText(
      `git show ${getShortHash(secondCommit.id)}`
    );
    await expect(detailPane).toContainText(secondCommit.summary);

    await page.keyboard.press("Escape");
    await expect(detailPane).toBeHidden();
    await expect(dialog).toBeVisible();

    assertCleanTelemetry(telemetry);
  });

  test("8. Classic View toggle persists across reload, switches back cleanly, and emits zero errors/warnings", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    // Toggle to Classic View from Taskbar
    await page
      .getByRole("button", { name: "Classic View" })
      .first()
      .click();

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      profile.firstName
    );
    await expect(page.locator("#projects")).toBeVisible();
    await expect(page.locator("#now")).toBeVisible();
    await assertNoSeriousAxeViolations(page, "Classic View");

    // Reload and verify Classic View persists from localStorage
    await page.reload();
    await expect(page.locator("#projects")).toBeVisible();
    await expect(
      page.getByRole("main", { name: "Vithaha.OS Desktop" })
    ).toHaveCount(0);

    // Switch back to Vithaha.OS and verify persistence after reload
    await page.getByRole("button", { name: /Vithaha\.OS/ }).click();
    await expect(
      page.getByRole("main", { name: "Vithaha.OS Desktop" })
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("main", { name: "Vithaha.OS Desktop" })
    ).toBeVisible();

    assertCleanTelemetry(telemetry);
  });

  test("10. No requests to fonts.googleapis.com or external font hosts", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");
    await page.waitForLoadState("networkidle");

    // Also switch to Classic View and check fonts there
    await page
      .getByRole("button", { name: "Classic View" })
      .first()
      .click();
    await page.waitForLoadState("networkidle");

    expect(telemetry.externalFontRequests).toEqual([]);
    assertCleanTelemetry(telemetry);
  });

  test("11. Jarvis HUD: greeting, sample queries, OS actions, quick chips, history nav, narrow reflow", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    const jarvisApp = apps.find((a) => a.id === "jarvis")!;
    const dialog = await openAppByDoubleClick(
      page,
      jarvisApp.shortTitle,
      jarvisApp.title
    );

    await expect(dialog).not.toContainText("Loading application...");

    const log = dialog.getByRole("log");
    await expect(log).toContainText(profile.fullName);
    await expect(log).toContainText(profile.experience[0].organization);
    await expect(log).toContainText(profile.availability.label);

    const statusPane = dialog.getByTestId("jarvis-status-pane");
    const chatPane = dialog.getByTestId("jarvis-chat-pane");

    for (const category of skillCategories) {
      await expect(statusPane).toContainText(category.title);
    }

    const input = dialog.getByRole("textbox", { name: "Jarvis command input" });

    // Query 1: ML stack
    await input.fill("what's your ML stack");
    await input.press("Enter");
    await expect(log).toContainText(skillCategories[1].skills[0]);

    // Query 2: RAG projects
    await input.fill("RAG projects");
    await input.press("Enter");
    const ragProject = projects.find((p) => p.domain.includes("RAG"))!;
    await expect(log).toContainText(ragProject.title);

    // Query 3: Specific project
    const fraudProject = projects.find((p) => p.id === "fraudulens")!;
    await input.fill(`tell me about ${fraudProject.title}`);
    await input.press("Enter");
    await expect(log).toContainText(fraudProject.problem);

    // Query 4: Unmatched fallback with suggestions
    await input.fill("zzz999 unmatched query");
    await input.press("Enter");
    await expect(log).toContainText("No exact telemetry match");

    // Quick-command chip works
    await dialog
      .getByRole("button", { name: "InsightsBricks AI internship" })
      .first()
      .click();
    await expect(log).toContainText(profile.experience[0].role);

    // Command history navigation (ArrowUp / ArrowDown)
    await input.focus();
    await page.keyboard.press("ArrowUp");
    await expect(input).toHaveValue("InsightsBricks AI internship");
    await page.keyboard.press("ArrowUp");
    await expect(input).toHaveValue("zzz999 unmatched query");
    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveValue("InsightsBricks AI internship");
    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveValue("");

    // Wide layout: statusPane sits to the right of chatPane
    const chatWide = (await chatPane.boundingBox())!;
    const statusWide = (await statusPane.boundingBox())!;
    expect(statusWide.x).toBeGreaterThanOrEqual(
      chatWide.x + chatWide.width - 2
    );

    // Narrow reflow (< 620px): statusPane stacks below chatPane
    const resizeHandle = page.getByRole("button", {
      name: `Resize ${jarvisApp.title}`,
    });
    const rBox = (await resizeHandle.boundingBox())!;
    await page.mouse.move(rBox.x + rBox.width / 2, rBox.y + rBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(rBox.x - 160, rBox.y, { steps: 6 });
    await page.mouse.up();

    await expect
      .poll(async () => {
        const cBox = (await chatPane.boundingBox())!;
        const sBox = (await statusPane.boundingBox())!;
        return sBox.y >= cBox.y + cBox.height - 2;
      })
      .toBe(true);

    // OS action: "open projects" opens Projects Explorer
    const projectsApp = apps.find((a) => a.id === "projects")!;
    await input.fill("open projects");
    await input.press("Enter");
    const projectsDialog = page.getByRole("dialog", {
      name: projectsApp.title,
    });
    await expect(projectsDialog).toBeVisible();

    // Bring Jarvis back to front via taskbar and test "open FrauduLens"
    await page
      .locator('nav[aria-label="Open applications"]')
      .locator(`button[title="${jarvisApp.title}"]`)
      .click();
    await input.fill(`open ${fraudProject.title}`);
    await input.press("Enter");
    await expect(
      projectsDialog.getByRole("region", { name: `${fraudProject.title} details` })
    ).toBeVisible();

    assertCleanTelemetry(telemetry);
  });

  test("12. Boot sequence: shows on fresh session, Skip enters desktop, does not reappear on reload", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/");

    const bootScreen = page.getByRole("status", {
      name: "Initializing Vithaha.OS",
    });
    await expect(bootScreen).toBeVisible();
    await expect(bootScreen).toContainText("Initializing Vithaha.OS...");
    await expect(bootScreen).toContainText(profile.fullName);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "05-boot-screen.png"),
    });

    await bootScreen
      .getByRole("button", { name: "Skip boot sequence" })
      .click();
    await expect(bootScreen).toBeHidden();
    await expect(
      page.getByRole("main", { name: "Vithaha.OS Desktop" })
    ).toBeVisible();

    // Reload within the same session -> boot screen stays skipped
    await page.reload();
    await expect(
      page.getByRole("main", { name: "Vithaha.OS Desktop" })
    ).toBeVisible();
    await expect(bootScreen).toHaveCount(0);

    // Fresh session without Skip auto-completes under 3.5s
    await page.evaluate(() => window.sessionStorage.clear());
    await page.reload();
    await expect(bootScreen).toBeVisible();
    const startMs = Date.now();
    await expect(bootScreen).toBeHidden({ timeout: 3600 });
    expect(Date.now() - startMs).toBeLessThan(3500);

    assertCleanTelemetry(telemetry);
  });

  test("13. SEO & SSR crawlability: raw HTML includes bio, projects, JSON-LD, canonical, robots & sitemap", async ({
    request,
  }) => {
    const htmlRes = await request.get("/");
    expect(htmlRes.status()).toBe(200);
    const html = await htmlRes.text();

    expect(html).toContain(profile.fullName);
    expect(html).toContain(profile.bio);
    for (const project of projects) {
      expect(html).toContain(project.title);
    }
    expect(html).toContain('type="application/ld+json"');
    expect(html).toContain('"@type":"Person"');
    expect(html).toContain(`rel="canonical" href="${siteConfig.url}"`);

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain(`${siteConfig.url}/sitemap.xml`);

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain(siteConfig.url);
  });
});

test.describe("Vithaha.OS Mobile (390x844)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("9. Mobile: defaults to siteConfig.defaultViewMobile, OS toggle shows grid, fullscreen window, drag disabled", async ({
    page,
    baseURL,
  }) => {
    const telemetry = attachTelemetry(page, baseURL!);
    await page.goto("/?boot=off");

    if (siteConfig.defaultViewMobile === "classic") {
      await expect(page.locator("#projects")).toBeVisible();
      await page
        .getByRole("button", { name: /Vithaha\.OS/ })
        .first()
        .tap();
    }

    const desktop = page.getByRole("main", { name: "Vithaha.OS Desktop" });
    await expect(desktop).toBeVisible();

    const shortcuts = page
      .getByRole("list", { name: "Desktop shortcuts" })
      .getByRole("listitem");
    await expect(shortcuts).toHaveCount(apps.length);

    // Verify icons form a 3-column grid (first 3 icons share the same row Y)
    const box0 = (await shortcuts.nth(0).boundingBox())!;
    const box1 = (await shortcuts.nth(1).boundingBox())!;
    const box2 = (await shortcuts.nth(2).boundingBox())!;
    expect(Math.abs(box0.y - box1.y)).toBeLessThan(4);
    expect(Math.abs(box1.y - box2.y)).toBeLessThan(4);
    expect(box1.x).toBeGreaterThan(box0.x);
    expect(box2.x).toBeGreaterThan(box1.x);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "03-mobile.png"),
      fullPage: true,
    });

    // Single tap opens fullscreen window
    const dashApp = apps.find((a) => a.id === "dashboard")!;
    await shortcuts.filter({ hasText: dashApp.shortTitle }).first().tap();

    const dialog = page.getByRole("dialog", { name: dashApp.title });
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toContainText("Loading application...");

    const winBox = (await dialog.boundingBox())!;
    expect(winBox.x).toBe(0);
    expect(winBox.y).toBe(0);
    expect(winBox.width).toBe(390);
    expect(winBox.height).toBe(844 - 40);

    // Resize handle should not be rendered on mobile
    await expect(
      page.getByRole("button", { name: `Resize ${dashApp.title}` })
    ).toHaveCount(0);

    // Dragging titlebar does not move window
    const titlebar = dialog.locator("h2", { hasText: dashApp.title });
    const tBox = (await titlebar.boundingBox())!;
    await page.mouse.move(tBox.x + 20, tBox.y + 10);
    await page.mouse.down();
    await page.mouse.move(tBox.x + 100, tBox.y + 120, { steps: 5 });
    await page.mouse.up();

    const afterDragBox = (await dialog.boundingBox())!;
    expect(afterDragBox.x).toBe(0);
    expect(afterDragBox.y).toBe(0);

    await expect
      .poll(() =>
        dialog.evaluate((el) => Number(getComputedStyle(el).opacity))
      )
      .toBe(1);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "04-mobile-window.png"),
      fullPage: true,
    });

    assertCleanTelemetry(telemetry);
  });
});

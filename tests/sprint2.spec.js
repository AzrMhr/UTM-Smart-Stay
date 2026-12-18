const { test, expect } = require('@playwright/test');
const U = p => ''+require('url').pathToFileURL(require('path').join(__dirname,'..')).href+'/' + p;
const st = (page, f, a) => page.evaluate(f, a);

test.describe('S2-01 Notification centre', () => {
  test('bell shows unread count and drawer lists notifications', async ({ page }) => {
    await page.goto(U('index.html#home'));
    const unread = await st(page, () => S.notifications.filter(n => !n.read).length);
    expect(unread).toBeGreaterThan(0);
    await page.click('button[title=Notifications]');
    await expect(page.locator('text=Notifications').first()).toBeVisible();
  });
  test('holding a room creates a HOLD_REMINDER notification', async ({ page }) => {
    await page.goto(U('index.html#residence/ktdi'));
    const id = await st(page, () => S.rooms.ktdi.find(r => r.status === 'available').id);
    await st(page, id => holdRoom(id), id);
    expect(await st(page, () => S.notifications[0].type)).toBe('HOLD_REMINDER');
  });
});

test.describe('S2-02 Profile & housing preferences', () => {
  test('saved preferences persist after reload', async ({ page }) => {
    await page.goto(U('index.html#profile'));
    await page.selectOption('#pf_campus', { index: 2 });
    await page.click('text=Save preferences');
    const saved = await st(page, () => S.user.prefs.campus);
    await page.reload();
    expect(await st(page, () => S.user.prefs.campus)).toBe(saved);
  });
});

test.describe('S2-03 OTP sign-in fix', () => {
  test('wrong OTP is rejected, 123456 signs in', async ({ page }) => {
    await page.goto(U('index.html'));
    await st(page, () => { signOut(); });
    await page.fill('#si_p', '+60123456789'); await page.fill('#si_m', 'A24MJ3028');
    await page.click('text=Request 6-digit SMS OTP');
    const boxes = page.locator('.oi');
    for (let i = 0; i < 6; i++) await boxes.nth(i).fill('9');
    await page.click('text=Verify & enter');
    await expect(page.locator('#si_err')).toContainText('Invalid code');
    for (let i = 0; i < 6; i++) await boxes.nth(i).fill(String(i + 1));
    await page.click('text=Verify & enter');
    expect(await st(page, () => S.user.signedIn)).toBe(true);
  });
  test('resend button is disabled during the 60-second cooldown', async ({ page }) => {
    await page.goto(U('index.html'));
    await st(page, () => signOut());
    await page.fill('#si_p', '+60123456789'); await page.fill('#si_m', 'A24MJ3028');
    await page.click('text=Request 6-digit SMS OTP');
    await expect(page.locator('#resend')).toBeDisabled();
  });
});

test.describe('S2-04 Deposit payment', () => {
  test('paying a held room confirms the booking with a UTM-PAY reference', async ({ page }) => {
    await page.goto(U('index.html#residence/ktdi'));
    const id = await st(page, () => S.rooms.ktdi.find(r => r.status === 'available').id);
    await st(page, id => holdRoom(id), id);
    await page.click('.modal >> text=/^Pay RM/');
    const b = await st(page, () => S.bookings[0]);
    expect(b.status).toBe('confirmed'); expect(b.payRef).toMatch(/^UTM-PAY-\d{5}$/);
    expect(await st(page, id => S.rooms.ktdi.find(r => r.id === id).status, id)).toBe('booked');
  });
  test('payment is refused after the hold has expired', async ({ page }) => {
    await page.goto(U('index.html#residence/ktdi'));
    const id = await st(page, () => S.rooms.ktdi.find(r => r.status === 'available').id);
    await st(page, id => { holdRoom(id); S.bookings[0].expiresAt = Date.now() - 1; pay(S.bookings[0].code); }, id);
    expect(await st(page, () => S.bookings[0].status)).toBe('expired');
  });
});

test.describe('S2-05 Automatic hold expiry', () => {
  test('sweeper releases an unpaid hold and logs HOLD_EXPIRED', async ({ page }) => {
    await page.goto(U('index.html#residence/ktdi'));
    const id = await st(page, () => S.rooms.ktdi.find(r => r.status === 'available').id);
    await st(page, id => { holdRoom(id); S.bookings[0].expiresAt = Date.now() - 1; sweep(); }, id);
    expect(await st(page, id => S.rooms.ktdi.find(r => r.id === id).status, id)).toBe('available');
    expect(await st(page, () => S.audit.some(a => a.action === 'HOLD_EXPIRED'))).toBe(true);
  });
});

test.describe('S2-06 My Bookings', () => {
  test('cancelling a booking releases the room', async ({ page }) => {
    await page.goto(U('index.html#residence/ktdi'));
    const id = await st(page, () => S.rooms.ktdi.find(r => r.status === 'available').id);
    await st(page, id => { holdRoom(id); closeModal(); }, id);
    await page.goto(U('index.html#bookings'));
    await page.click('button:has-text("Cancel") >> nth=0');
    expect(await st(page, () => S.bookings[0].status)).toBe('cancelled');
  });
});

test.describe('S2-07 Roommate matching', () => {
  test('cards are sorted by compatibility score', async ({ page }) => {
    await page.goto(U('index.html#community'));
    const scores = await st(page, () => S.roommates.filter(o => o.req !== 'mine').map(score).map(s => s.pct ?? s));
    const sorted = [...scores].sort((a, b) => b - a);
    expect(scores.length).toBeGreaterThan(1);
    const shown = await page.locator('text=/^\\d+%$/').allTextContents();
    expect(shown.map(s => parseInt(s))).toEqual(sorted);
  });
  test('connect sends a roommate request', async ({ page }) => {
    await page.goto(U('index.html#community'));
    await page.click('button:has-text("Connect") >> nth=0');
    expect(await st(page, () => S.roommates.some(o => o.req === 'sent'))).toBe(true);
  });
});

test.describe('S2-08 Carpool', () => {
  test('reserving then cancelling a seat restores seat count', async ({ page }) => {
    await page.goto(U('index.html#community'));
    const c = await st(page, () => S.carpools.find(c => c.seats > 0 && !c.passengers.includes(S.user.matric)));
    await st(page, id => reserveSeat(id), c.id);
    expect(await st(page, id => S.carpools.find(x => x.id === id).seats, c.id)).toBe(c.seats - 1);
    await st(page, id => cancelSeat(id), c.id);
    expect(await st(page, id => S.carpools.find(x => x.id === id).seats, c.id)).toBe(c.seats);
  });
});

test.describe('S2-10 Waitlist offers (/admin)', () => {
  test('released room is offered to queue position #1 with a 24 h deadline', async ({ page }) => {
    await page.goto(U('admin.html#waitlist'));
    await page.click('button:has-text("Sign in")');
    await page.goto(U('admin.html#waitlist'));
    await page.click('text=Release a room >> nth=1');
    await page.click('text=/Send offer to #1/');
    const w = await st(page, () => S.waitlist.find(w => w.status === 'offered'));
    expect(w.pos).toBe(1);
    const hrs = (w.offerExpiresAt - Date.now()) / 3600000;
    expect(hrs).toBeGreaterThan(23.9); expect(hrs).toBeLessThanOrEqual(24);
  });
});

test.describe('S2-11 Occupancy report (/admin)', () => {
  test('Export CSV downloads occupancy_report.csv', async ({ page }) => {
    await page.goto(U('admin.html#reports'));
    await page.click('button:has-text("Sign in")');
    await page.goto(U('admin.html#reports'));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=Export CSV')]);
    expect(dl.suggestedFilename()).toBe('occupancy_report.csv');
  });
});

test.describe('S2-13 Regression (Sprint 1)', () => {
  test('atomic lock rejects a second booking of the same room', async ({ page }) => {
    await page.goto(U('sysadmin.html#lock'));
    await page.click('text=Run race test');
    expect(await st(page, () => S.audit.some(a => a.action === 'LOCK_REJECTED'))).toBe(true);
  });
  for (const [name, hash] of [['student dashboard','index.html#home'],['search','index.html#search'],['campus map','index.html#map'],['messaging','index.html#messages']]) {
    test(`${name} page loads without errors`, async ({ page }) => {
      const errs = []; page.on('pageerror', e => errs.push(e.message));
      await page.goto(U(hash)); await page.waitForTimeout(200);
      expect(errs).toEqual([]);
    });
  }
});

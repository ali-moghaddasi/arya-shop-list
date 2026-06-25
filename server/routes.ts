import { Router, Request, Response } from "express";
import { db } from "./db";
import { users, shoppingLists, listMembers, items, families, familyRequests } from "../shared/schema";
import { eq, and, or, inArray } from "drizzle-orm";
import { hashPassword, generatePublicId, passport } from "./auth";
import { broadcastToList } from "./ws";

const router = Router();

function requireAuth(req: Request, res: Response, next: Function) {
  if (!req.isAuthenticated()) return res.status(401).json({ error: "احراز هویت نشده" });
  next();
}

// AUTH
router.post("/auth/register", async (req, res) => {
  try {
    const { username, password, email, phone } = req.body;
    if (!username || !password) return res.status(400).json({ error: "نام کاربری و رمز عبور الزامی است" });

    const [existing] = await db.select().from(users).where(eq(users.username, username));
    if (existing) return res.status(400).json({ error: "این نام کاربری قبلاً ثبت شده است" });

    const hashedPassword = await hashPassword(password);
    let publicId = generatePublicId();
    // ensure unique
    let attempts = 0;
    while (attempts < 10) {
      const [exists] = await db.select().from(users).where(eq(users.publicId, publicId));
      if (!exists) break;
      publicId = generatePublicId();
      attempts++;
    }

    const [user] = await db.insert(users).values({
      username,
      password: hashedPassword,
      email: email || null,
      phone: phone || null,
      publicId,
    }).returning();

    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: "خطا در ورود" });
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.post("/auth/login", (req, res, next) => {
  passport.authenticate("local", (err: any, user: any, info: any) => {
    if (err) return res.status(500).json({ error: "خطای سرور" });
    if (!user) return res.status(401).json({ error: info?.message || "احراز هویت ناموفق" });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: "خطا در ورود" });
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    });
  })(req, res, next);
});

router.post("/auth/logout", (req, res) => {
  req.logout(() => {
    res.json({ ok: true });
  });
});

router.get("/auth/me", requireAuth, (req, res) => {
  const user = req.user as any;
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// LISTS
router.get("/lists", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const memberOf = await db.select({ listId: listMembers.listId }).from(listMembers).where(eq(listMembers.userId, user.id));
    const listIds = memberOf.map((m) => m.listId);
    if (listIds.length === 0) return res.json([]);

    const allLists = await db.select().from(shoppingLists).where(inArray(shoppingLists.id, listIds));

    const result = await Promise.all(
      allLists.map(async (list) => {
        const itemCount = await db.select().from(items).where(eq(items.listId, list.id));
        const members = await db
          .select({ id: users.id, username: users.username, avatar: users.avatar })
          .from(listMembers)
          .innerJoin(users, eq(listMembers.userId, users.id))
          .where(eq(listMembers.listId, list.id));
        return { ...list, itemCount: itemCount.length, members };
      })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.post("/lists", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    if (!user.isPremium) {
      const owned = await db.select().from(shoppingLists).where(eq(shoppingLists.ownerId, user.id));
      if (owned.length >= 2) return res.status(403).json({ error: "سقف لیست‌های رایگان به پایان رسید" });
    }

    const { name, budget } = req.body;
    if (!name) return res.status(400).json({ error: "نام لیست الزامی است" });

    const [list] = await db.insert(shoppingLists).values({ name, ownerId: user.id, budget: budget || null }).returning();
    await db.insert(listMembers).values({ listId: list.id, userId: user.id, role: "owner" });

    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.get("/lists/:id", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [member] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
    if (!member) return res.status(403).json({ error: "دسترسی ندارید" });

    const [list] = await db.select().from(shoppingLists).where(eq(shoppingLists.id, listId));
    if (!list) return res.status(404).json({ error: "لیست یافت نشد" });

    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.delete("/lists/:id", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [list] = await db.select().from(shoppingLists).where(eq(shoppingLists.id, listId));
    if (!list) return res.status(404).json({ error: "لیست یافت نشد" });
    if (list.ownerId !== user.id) return res.status(403).json({ error: "فقط صاحب لیست می‌تواند آن را حذف کند" });

    await db.delete(shoppingLists).where(eq(shoppingLists.id, listId));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

// ITEMS
router.get("/lists/:id/items", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [member] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
    if (!member) return res.status(403).json({ error: "دسترسی ندارید" });

    const allItems = await db.select().from(items).where(eq(items.listId, listId));
    res.json(allItems);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.post("/lists/:id/items", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [member] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
    if (!member) return res.status(403).json({ error: "دسترسی ندارید" });

    const { name, quantity, unit, note } = req.body;
    if (!name) return res.status(400).json({ error: "نام آیتم الزامی است" });

    const [item] = await db.insert(items).values({ listId, name, quantity: quantity || 1, unit: unit || "عدد", note: note || null }).returning();

    broadcastToList(listId, { type: "ITEM_ADD", item }, user.id);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.patch("/items/:id", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const itemId = parseInt(req.params.id);
    const [item] = await db.select().from(items).where(eq(items.id, itemId));
    if (!item) return res.status(404).json({ error: "آیتم یافت نشد" });

    const [member] = await db.select().from(listMembers).where(and(eq(listMembers.listId, item.listId), eq(listMembers.userId, user.id)));
    if (!member) return res.status(403).json({ error: "دسترسی ندارید" });

    const updates: any = {};
    if (req.body.isCompleted !== undefined) updates.isCompleted = req.body.isCompleted;
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.quantity !== undefined) updates.quantity = req.body.quantity;
    if (req.body.unit !== undefined) updates.unit = req.body.unit;
    if (req.body.note !== undefined) updates.note = req.body.note;

    const [updated] = await db.update(items).set(updates).where(eq(items.id, itemId)).returning();
    broadcastToList(item.listId, { type: "ITEM_UPDATE", item: updated }, user.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.delete("/items/:id", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const itemId = parseInt(req.params.id);
    const [item] = await db.select().from(items).where(eq(items.id, itemId));
    if (!item) return res.status(404).json({ error: "آیتم یافت نشد" });

    const [member] = await db.select().from(listMembers).where(and(eq(listMembers.listId, item.listId), eq(listMembers.userId, user.id)));
    if (!member) return res.status(403).json({ error: "دسترسی ندارید" });

    await db.delete(items).where(eq(items.id, itemId));
    broadcastToList(item.listId, { type: "ITEM_DELETE", itemId }, user.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

// MEMBERS
router.get("/lists/:id/members", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [myMembership] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
    if (!myMembership) return res.status(403).json({ error: "دسترسی ندارید" });

    const members = await db
      .select({ id: users.id, username: users.username, avatar: users.avatar, role: listMembers.role })
      .from(listMembers)
      .innerJoin(users, eq(listMembers.userId, users.id))
      .where(eq(listMembers.listId, listId));

    res.json(members);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.post("/lists/:id/members", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const [myMembership] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
    if (!myMembership || myMembership.role !== "owner") return res.status(403).json({ error: "فقط صاحب لیست می‌تواند عضو اضافه کند" });

    const { userId } = req.body;
    const [existing] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, userId)));
    if (existing) return res.status(400).json({ error: "این کاربر قبلاً عضو لیست است" });

    const [newMember] = await db.insert(listMembers).values({ listId, userId, role: "member" }).returning();
    const [memberUser] = await db.select({ id: users.id, username: users.username, avatar: users.avatar }).from(users).where(eq(users.id, userId));

    broadcastToList(listId, { type: "MEMBER_ADD", member: { ...newMember, ...memberUser } }, user.id);
    res.json(newMember);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.delete("/lists/:id/members/:userId", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const targetUserId = parseInt(req.params.userId);

    if (targetUserId !== user.id) {
      const [myMembership] = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id)));
      if (!myMembership || myMembership.role !== "owner") return res.status(403).json({ error: "دسترسی ندارید" });
    }

    await db.delete(listMembers).where(and(eq(listMembers.listId, listId), eq(listMembers.userId, targetUserId)));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

// FAMILY
router.get("/family", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const fams = await db.select().from(families).where(or(eq(families.userId1, user.id), eq(families.userId2, user.id)));
    const otherIds = fams.map((f) => (f.userId1 === user.id ? f.userId2 : f.userId1));
    if (otherIds.length === 0) return res.json([]);

    const members = await db
      .select({ id: users.id, username: users.username, avatar: users.avatar, publicId: users.publicId })
      .from(users)
      .where(inArray(users.id, otherIds));

    res.json(members);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.post("/family", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    if (!user.isPremium) {
      const fams = await db.select().from(families).where(or(eq(families.userId1, user.id), eq(families.userId2, user.id)));
      if (fams.length >= 1) return res.status(403).json({ error: "سقف اعضای خانواده رایگان به پایان رسید" });
    }

    const { publicId } = req.body;
    const [target] = await db.select().from(users).where(eq(users.publicId, publicId));
    if (!target) return res.status(404).json({ error: "کاربر یافت نشد" });
    if (target.id === user.id) return res.status(400).json({ error: "نمی‌توانید خود را اضافه کنید" });

    const [existing] = await db.select().from(families).where(
      or(
        and(eq(families.userId1, user.id), eq(families.userId2, target.id)),
        and(eq(families.userId1, target.id), eq(families.userId2, user.id))
      )
    );
    if (existing) return res.status(400).json({ error: "این کاربر قبلاً در خانواده شماست" });

    await db.insert(families).values({ userId1: user.id, userId2: target.id });
    res.json({ id: target.id, username: target.username, avatar: target.avatar, publicId: target.publicId });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

router.delete("/family/:userId", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const targetId = parseInt(req.params.userId);
    await db.delete(families).where(
      or(
        and(eq(families.userId1, user.id), eq(families.userId2, targetId)),
        and(eq(families.userId1, targetId), eq(families.userId2, user.id))
      )
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

// UPDATE PROFILE
router.patch("/auth/profile", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const updates: any = {};
    if (req.body.username) {
      const [existing] = await db.select().from(users).where(eq(users.username, req.body.username));
      if (existing && existing.id !== user.id) return res.status(400).json({ error: "این نام کاربری قبلاً استفاده شده" });
      updates.username = req.body.username;
    }
    if (req.body.avatar !== undefined) updates.avatar = req.body.avatar;
    if (req.body.newPassword) {
      const { hashPassword: hp } = await import("./auth");
      updates.password = await hp(req.body.newPassword);
    }

    const [updated] = await db.update(users).set(updates).where(eq(users.id, user.id)).returning();
    const { password: _, ...safeUser } = updated;
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

// Lists settings - get family members for list access
router.get("/lists/:id/family-access", requireAuth, async (req, res) => {
  const user = req.user as any;
  try {
    const listId = parseInt(req.params.id);
    const fams = await db.select().from(families).where(or(eq(families.userId1, user.id), eq(families.userId2, user.id)));
    const otherIds = fams.map((f) => (f.userId1 === user.id ? f.userId2 : f.userId1));

    if (otherIds.length === 0) return res.json([]);

    const familyMembers = await db
      .select({ id: users.id, username: users.username, avatar: users.avatar })
      .from(users)
      .where(inArray(users.id, otherIds));

    const memberships = await db.select().from(listMembers).where(and(eq(listMembers.listId, listId), inArray(listMembers.userId, otherIds)));
    const memberSet = new Set(memberships.map((m) => m.userId));

    res.json(familyMembers.map((f) => ({ ...f, hasAccess: memberSet.has(f.id) })));
  } catch (err) {
    res.status(500).json({ error: "خطای سرور" });
  }
});

export default router;

import { Router } from "express";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

// CREATE
router.post("/", async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;
    const task = await Task.create({
      user: req.userId,
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      tags
    });
    res.status(201).json(task);
  } catch (e) {
    res.status(400).json({ error: "Cannot create task" });
  }
});

// READ (list with filters/sort/search/pagination)
router.get("/", async (req, res) => {
  try {
    const {
      q,                    // text search
      status,               // todo|in-progress|done
      priority,             // low|medium|high
      tags,                 // comma-separated
      dueBefore,            // ISO date
      dueAfter,             // ISO date
      sort = "createdAt_desc",
      page = 1,
      limit = 10
    } = req.query;

    const filter = { user: req.userId };

    if (q) filter.$text = { $search: q };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (tags) {
      const arr = String(tags).split(",").map(s => s.trim()).filter(Boolean);
      if (arr.length) filter.tags = { $all: arr };
    }

    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
      if (dueAfter)  filter.dueDate.$gte = new Date(dueAfter);
    }

    const [field, dir] = String(sort).split("_"); // e.g. "dueDate_asc"
    const sortSpec = {};
    if (field) sortSpec[field] = dir === "asc" ? 1 : -1;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const [items, total] = await Promise.all([
      Task.find(filter).sort(sortSpec).skip((pageNum - 1) * limitNum).limit(limitNum),
      Task.countDocuments(filter)
    ]);

    res.json({ items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch {
    res.status(500).json({ error: "Cannot fetch tasks" });
  }
});

// READ one
router.get("/:id", async (req, res) => {
  const t = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!t) return res.status(404).json({ error: "Not found" });
  res.json(t);
});

// UPDATE
router.patch("/:id", async (req, res) => {
  try {
    const updates = req.body;
    if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);
    const t = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true }
    );
    if (!t) return res.status(404).json({ error: "Not found" });
    res.json(t);
  } catch {
    res.status(400).json({ error: "Cannot update task" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  const t = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!t) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

export default router;

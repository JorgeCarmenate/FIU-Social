import express from "express";
import Org from "../models/Org.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/", async (req, res) => {
  console.log("GET /api/orgs hit");
  try {
    const orgs = await Org.find().sort({ name: 1 });
    console.log(`Found ${orgs.length} orgs`);
    res.json(orgs);
  } catch (err) {
    console.error("Error fetching orgs:", err);
    res.status(500).json({ message: "Server error" });
  }
});

const toSlug = (s = "") =>
  String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

router.get("/:slug", async (req, res) => {
  const raw = req.params.slug;
  const s = raw.toLowerCase();

  try {
    let org =
      (await Org.findOne({ slug: s })) ||
      (await Org.findOne({ username: s })) ||
      (await Org.findOne({
        $expr: {
          $eq: [
            {
              $replaceAll: {
                input: {
                  $replaceAll: {
                    input: { $toLower: "$name" },
                    find: /[^a-z0-9]+/g,
                    replacement: "-",
                  },
                },
                find: "--",
                replacement: "-",
              },
            },
            s,
          ],
        },
      }));

    if (!org) {
      const candidates = await Org.findOne({ name: new RegExp(`^${raw.replace(/-/g, "[\\s-]")}$`, "i") }).limit(1);
      org = candidates[0];
    }

    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    res.json(org);
  } catch (e) {
    console.error("Error in /api/orgs/:slug", e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET organization members
router.get("/:orgId/members", async (req, res) => {
  try {
    const { orgId } = req.params;

    const org = await Org.findById(orgId);

    if (!org) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    // Get users who have this org in their organizations array
    const members = await User.find({ 
      organizations: orgId 
    }).select('_id full_name user_name profile_pic email');

    res.json(members);

  } catch (error) {
    console.error('Get organization members error:', error);
    res.status(500).json({ error: 'Server error fetching members' });
  }
});

export default router;
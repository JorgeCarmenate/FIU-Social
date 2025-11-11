import mongoose from "mongoose";

const orgSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    avatar: { type: String, default: "https://via.placeholder.com/150" },
    bio: { type: String },
    description: { type: String },
    campus: { type: String },
    categories: { type: [String], default: [] },
    connections: { type: [String], default: [] },
    followers: { type: [String], default: [] },
    following: { type: [String], default: [] },
    followerCount: { type: Number, default: 0 },
    tags: { type: [String], default: [] },
    type: { type: String, default: "org" },
    verified: { type: Boolean, default: false },
    admins: { type: [String], ref: "User", default: [] },
    cover_photo: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1531590878845-12627191e687?w=1200&h=400&fit=crop",
    },
    displayName: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, minimize: false }
);

const Org = mongoose.model("Org", orgSchema);
export default Org;
# Capstone-2
Feature Checklist
Team: FIU Social Hub

User Authentication & Profiles
Signup/Login with Panther ID
Logic: Users must sign up/login with FIU email + Panther ID attached.
HTTP Request: POST /auth/signup, POST /auth/login
Parameters: email, password, pantherId
Response Data: { userId, pantherId, profile, token }
Profile Management
Logic: Users can edit display name, avatar, bio.
HTTP Request: GET/PUT /profiles/:id
Parameters: { displayName, bio, avatar }
Response Data: profile JSON
Follow/Unfollow
Logic: Users can follow/unfollow users and orgs.
HTTP Request: POST /follow, DELETE /follow
Parameters: { followerId, followeeId, followeeType }
Response Data: { status }

Posts (Text, Image, or Video — One Per Post)
Create Post
Logic: Post must be:
Text only, OR
One image + caption (optional), OR
One video + caption (optional).
HTTP Request: POST /posts (multipart if media)
Parameters: caption, media (image|video|null)
Response Data: post JSON
Feed Display (Home)
Logic: Shows posts from followed users/orgs in reverse chronological order.
HTTP Request: GET /feed/home
Response Data: list of posts
Likes & Comments
Logic: Like/unlike posts, add comments.
HTTP Request: POST/DELETE /posts/:id/like, POST /posts/:id/comments
Response Data: counts or comment JSON
User Post Deletion
Logic: Users can delete their own posts.
HTTP Request: DELETE /posts/:id
Response Data: { status }

Explore Feed (Algorithmic)
Initial
Popular/randomized mix.
GET /feed/explore
Enhanced
ε-greedy bandit or embedding-based recommender using clicks, likes, dwell time.
POST /telemetry/reward
Search Bar (Top of Explore)
Search users, orgs, posts.
GET /search?q=&type=user|org|post

Organizations Directory
Org Listing
Logic: Directory like PantherConnect (screenshot). Search + filter + list.
HTTP Request: GET /orgs
Response Data: org JSON
Org Profiles
Logic: Click org → org profile (like a user profile).
Can have multiple admins (linked from normal user accounts).
Org admins can:
Edit org bio
Post as the org
Super-Admin
Only super-admins (your group) can create new orgs.
POST /orgs

Multi-Role Management
Super-Admin (Capstone Team)
Create orgs
Delete any post
Manage block list (words/images)
Org Admins
Normal users assigned to an org.
Can manage org bio & post from org account.
Multiple admins allowed.

AI Chatbot (FIU + Orgs Info)
Question: Do you need full RAG?
Pros: More accurate, scalable, answers grounded in docs.
Cons: Complexity — vector DB, ingestion pipelines, embedding jobs.
👉 For Capstone, a simpler version could work:
Seed chatbot with structured org data (bios, meeting times, categories).
Add static FIU FAQs manually.
Use prompt engineering to simulate retrieval without a full vector DB.
Option A (Simpler, Faster): Hardcoded + structured dataset → chatbot prompt.
Option B (More Impressive): Small RAG pipeline with embeddings in pgvector/FAISS.
Both meet the requirement — it depends if your team wants to spend time on ML infra or on polishing the app.

Navigation / UI
Bottom Nav Tabs:
Home | Explore | Chatbot | Orgs | Profile
Top Right Post Button (+): universal create post.
Explore Page:
Search bar at top.
Orgs Page:
Directory style (like PantherConnect screenshot).


Documentation Requirements
To maintain clarity and professionalism in the codebase, the following three forms of documentation must be completed and kept up to date throughout development:
README.md – The top-level document in the repository. It should include:
Project overview and purpose
Feature list
Setup steps and installation instructions
How to run the app locally
Tech stack used
Team members and roles
API Documentation (API.md or OpenAPI/Swagger spec) – Provides details on all available endpoints, request parameters, and example responses. Each endpoint should include method, parameters, response structure, and error codes. Example:
Code Comments & Docstrings – Each function, class, and complex logic block should include short comments or docstrings explaining its purpose, expected inputs/outputs, and any non-obvious logic. This ensures maintainability and readability for future developers.


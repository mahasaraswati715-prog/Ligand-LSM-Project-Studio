# Ligand LSM — Project Studio
MERN implementation of the Batch-Wise Project Discovery, Serial Title Management & Booking System SRS. React 18 + Webpack/Babel + plain CSS. No Vite, no Tailwind. Express / MongoDB / Mongoose. Guest, Student and Admin have separate layouts.

## Start on Windows (VS Code)
Install Node.js 22 LTS, MongoDB Community Server and MongoDB Compass. Start the MongoDB service. Extract this ZIP into a fresh folder and open `Ligand_LSM_MERN` in VS Code.

**Terminal 1 — backend**:
```powershell
cd server
npm install
npm start
```
On the first start, the server creates `server/.env` automatically from `.env.example` with a random private JWT secret. Do not copy the example manually. The default connection is `mongodb://127.0.0.1:27017/ligand_lsm`. Change `MONGO_URI` in `.env` if using a different server. No seed command and no pre-created accounts, projects, title sets or batches.

**Terminal 2 — frontend** (from project root):
```powershell
cd client
npm install
npm start
```
Open http://localhost:3000. The frontend proxies `/api` to port 5000. Health: http://localhost:5000/api/health.

## MongoDB Compass
In Compass choose New Connection, paste `mongodb://127.0.0.1:27017/ligand_lsm` and click Connect. Refresh the database list after the backend starts. The `ligand_lsm` database contains `users`, `batches`, `projects`, `projectTitleSets`, `batchTitleAssignments`, `projectBookings` and `projectModuleAudit`. Compass is a GUI; MongoDB Community Server must be installed and running separately. Passwords are stored as bcrypt hashes, not plaintext. This fresh database does not migrate data from earlier versions.

## Create your own admin and student accounts
1. Register your own account on http://localhost:3000/register. All public registrations are students by default.
2. Open another terminal in the `server` folder and run `npm run make-admin -- your@email.com` with the actual registered email. This local database operator command promotes an unassigned account. There is no public admin registration route.
3. Log out and log in again with your email and chosen password. You will enter the admin dashboard.
4. Under **Students & batches**, create your real batches. Other users can register and the admin can assign each to a batch. Students cannot self-assign.
5. Enter approved master projects; create title-set mappings; submit for review and approve; then assign an approved set to each batch. No sample records are preloaded. The supplied SRS does not contain the actual ~150 project records.

## Folder structure
```
client/
  public/index.html
  src/
    layouts/
      guest/  GuestLayout.jsx Home.jsx About.jsx Login.jsx Register.jsx AuthForm.jsx
      user/   UserLayout.jsx Dashboard.jsx Projects.jsx ProjectDetail.jsx MyProject.jsx History.jsx
      admin/  AdminLayout.jsx Dashboard.jsx Projects.jsx TitleSets.jsx Assignments.jsx Bookings.jsx Students.jsx Audit.jsx
    components/UI.jsx
    context/AuthContext.jsx
    services/api.js
    styles/global.css
    App.jsx index.jsx
  webpack.config.js
server/
  config/          db.js identity.js env.js
  controllers/     authController.js studentController.js adminController.js
  models/          index.js Project.js TitleSet.js Assignment.js Booking.js User.js Batch.js Audit.js
  routes/          authRoutes.js studentRoutes.js adminRoutes.js
  middleware/      auth.js
  services/        catalogue.js mutation.js errors.js
  scripts/makeAdmin.js
  tests/booking.test.js
  index.js
  .env.example
```

## SRS implementation
- Master library: stable LIG-P IDs, full scope fields, status, create/edit/deactivate. No destructive project delete.
- Title sets: one mapping per project; normalized distinct titles; draft/review/approved; copy new version to edit approved sets. Approval and assignment require every currently active project to be mapped. Adding a project later requires a new set version to expose it.
- Existing batch assignment: one assignment per batch, approved sets only. Same batch sees same titles. Students cannot choose a batch or title set when booking.
- Student: catalogue, search/filter, details, availability, explicit reservation/release and history. Booking request includes displayed title and set ID; stale display is rejected. Two MongoDB partial unique indexes enforce one active booking per student/batch and project/batch. Release is an atomic owner-only conditional update, preserving title snapshot, dates and reason. Duplicate keys produce HTTP 409. Different batches can reserve the same project independently.
- Admin: dashboard, batch-specific availability, booking filters/details, administrative audit. No synopsis features, guide portal, groupId or automatic release. Optional AI title generator and optional dedicated booking-event collection are not included; booking documents retain booking/release actors and dates. Admin can inspect, not release another student's booking.
- Local single-server mode serializes project/assignment/booking mutations within one server process; database uniqueness protects active reservations independently. For multi-instance operation set BOOKING_TRANSACTIONS=true with replica-set MongoDB/Atlas. Transactions write-lock the assignment and project records while booking to conflict with concurrent assignment/status changes. Local nontransactional audit writes are separate from primary mutations; production transactions include audit writes.

## Existing LSM integration (required for real deployment)
The SRS describes an enhancement, not a replacement. Original LSM source, identity schemas, approved catalogue and existing routes were not supplied. This standalone runnable scaffold therefore includes local registered identities and a configurable integration adapter. Production integration has not been performed or verified.

1. Mount module routes in existing Express application; adapt collection names/indexes after reviewing existing schemas, backups and migrations. Use a separate database for standalone development. Preserve existing routes and modules.
2. Set `LOCAL_AUTH=false`, `BOOKING_TRANSACTIONS=true`, and `LSM_ADAPTER_PATH` to an absolute or server-relative JS adapter. Adapter exports `authenticate(req)` (validates existing session/token and returns `{studentId,name,email,role,batchId}`), `getBatch(batchId)` (returns existing active batch or null), `listBatches()` (returns existing active batch records `{batchId,name}`). Map LSM roles to `admin` / `student`. Use server-derived identities. Adapt the client AuthContext/API token handling to the existing LSM session and mount protected layouts in existing routes. Use the existing LSM login/register and remove local Students & batches links. Local registration/login and batch-management endpoints are disabled in integration mode.
3. Review identity consistency, migration, authorization, concurrency and regression behavior on staging with the original LSM. Existing student batch changes must be coordinated with booking rules. Approved project scope/title quality needs human review. Production hardening (cookie/session or existing SSO, HTTPS, rate limits, logging, dependency audit, backups, access monitoring) is needed before public exposure.

## Build
`cd client; npm run build` creates `client/dist`. The Express server serves that build automatically if the directory exists. Start server and visit http://localhost:5000. Use an appropriate HTTPS reverse proxy in production.

## Verification
Server JavaScript syntax was checked using Node. Frontend JSX is parsed with an available parser if available; npm packages and MongoDB are not installed in the creation environment, and npm registry DNS is unavailable. Actual dependency installation, frontend build, running login and database-backed concurrency tests must be done locally. No claim of live end-to-end verification is made.

Optional API test (dedicated isolated test database only, running server, with two batches assigned different approved sets containing at least two common projects). Supply your own test admin and batch IDs in PowerShell:
```powershell
$env:TEST_ADMIN_EMAIL='your-test-admin-email'
$env:TEST_ADMIN_PASSWORD='your-test-admin-password'
$env:TEST_BATCH_A='your-first-test-batch-id'
$env:TEST_BATCH_B='your-second-test-batch-id'
$env:RUN_API_TESTS='true'
npm test
```
The test creates temporary test student accounts, exercises permissions, same/different batch titles, simultaneous conflicts, release ownership, retained history, cross-batch booking, and rebooking. It releases successful test bookings but retains history and test accounts. Default `npm test` skips the live test unless explicitly enabled. Use a separate fresh isolated test DB for tests.

Manual acceptance: create project; create new set version mapping every active project; submit/review/approve; assign to a batch; confirm two students see same titles; reserve with one and verify second sees Booked after refresh; attempt second booking, verify first remains; release and rebook; reassign set and verify historical snapshot unchanged; deactivate and confirm no new booking; inspect admin reports. Verify original LSM modules separately after integration.

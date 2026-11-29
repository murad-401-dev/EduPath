# EduPath — Graduate Study and Scholarship Planning Platform

SE331 Software Engineering Design Capstone Project — Fall 2026
Daffodil International University — Group 01, Lab Section C1

**Team:** Farhan Jaman Ayon, Md. Alimun Kabir, Md. Murad Hasan Mim

EduPath helps students find suitable MSc/PhD programs and scholarships, check eligibility, and plan their applications.

## Tech Stack

- **Frontend:** React (with Vite), React Router, plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (local for development, MongoDB Atlas for deployment) using Mongoose
- **Authentication:** JWT, passwords hashed with bcryptjs

## Module 1 Progress

| Feature | Status |
|---|---|
| FR-01 Registration, Login & Profile | Done |
| FR-02 Academic Information | Done |
| FR-03 Study Preferences | Done |
| FR-04 University & Program Search | Done (27 real programs) |

## Module 1 Work Distribution

| Member | Feature |
|---|---|
| Farhan Jaman Ayon (Member 1) | FR-01 Registration, Login & Profile, FR-04 University & Program Search |
| Md. Alimun Kabir (Member 2) | FR-02 Academic Information |
| Md. Murad Hasan Mim (Member 3) | FR-03 Study Preferences, Project Setup |

## Module 2 Progress

Module 2 is complete and merged into `main` (14 November 2026).

| Feature | Status |
|---|---|
| FR-05 AI-Based Program Eligibility Checking (Gemini) | Done (needs `GEMINI_API_KEY`) |
| FR-06 Personalized Program Matching | Done |
| FR-07 Scholarship Search & Eligibility | Done (9 real scholarships) |
| FR-08 Program/Scholarship Comparison & Shortlisting | Done |

## Module 2 Work Distribution

| Member | Feature |
|---|---|
| Farhan Jaman Ayon (Member 1) | FR-07 Scholarship Search & Eligibility |
| Md. Alimun Kabir (Member 2) | FR-05 AI-Based Program Eligibility Checking, FR-08 Comparison & Shortlisting |
| Md. Murad Hasan Mim (Member 3) | FR-06 Personalized Program Matching, Module 2 Setup |

## Module 3 Progress

| Feature | Status |
|---|---|
| FR-09 Application Requirements Tracker | Done |
| FR-10 Document Checklist & Management | Done |
| FR-11 Application Deadline Planner | Done |
| FR-12 Official Application Link & Guidance | Done |

## Module 3 Work Distribution

| Member | Feature |
|---|---|
| Farhan Jaman Ayon (Member 1) | FR-09 Application Requirements Tracker |
| Md. Alimun Kabir (Member 2) | FR-10 Document Checklist & Management |
| Md. Murad Hasan Mim (Member 3) | FR-11 Application Deadline Planner, FR-12 Official Application Link & Guidance, Module 3 Setup |

## How to Run

You need **Node.js** and **MongoDB** (local install or an Atlas connection string).

### 1. Backend

```bash
cd backend
npm install
npm run seed                # only the first time: adds the real programs
npm run seed-scholarships   # only the first time: adds the real scholarships
npm run dev
```

Create `backend/.env` if it does not exist:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/edupath
JWT_SECRET=any_long_random_text
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Get a free Gemini API key from https://aistudio.google.com/app/apikey. Never commit it.

You should see `Server running on http://localhost:5000` and `MongoDB connected`.

### 2. Frontend (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

| Method | URL | Description | Login needed |
|---|---|---|---|
| POST | /api/users/register | Create an account | No |
| POST | /api/users/login | Log in, returns a JWT token | No |
| GET | /api/users/profile | Get the logged-in student's data | Yes |
| PUT | /api/users/profile | Update name and email | Yes |
| PUT | /api/users/academic | Save academic information | Yes |
| PUT | /api/users/preferences | Save study preferences | Yes |
| GET | /api/programs | Search programs. Optional query: `country`, `degree`, `subject`, `maxTuition` | No |
| GET | /api/programs/subjects | Subject suggestions with short names (CS, SWE, AI, IT) and program counts | No |
| POST | /api/eligibility/:programId | AI eligibility check with Gemini (FR-05) | Yes |
| GET | /api/matches | Recommended programs in the preferred subject with a fit score, highest first (FR-06) | Yes |
| GET | /api/scholarships | Scholarships with eligibility. Optional query: `country`, `degree` (FR-07) | Yes |
| POST | /api/scholarships/:id/ai-check | AI (Gemini) eligibility check for one scholarship: matched, missing, to verify, summary (FR-07) | Yes |
| GET | /api/shortlist | Shortlisted programs and scholarships (FR-08) | Yes |
| POST | /api/shortlist | Add `{ itemType: "program" or "scholarship", itemId }` (FR-08) | Yes |
| DELETE | /api/shortlist/:itemType/:itemId | Remove from shortlist (FR-08) | Yes |
| POST | /api/applications | Start an application plan `{ itemType, itemId }` from the shortlist | Yes |
| GET | /api/applications | All application plans with progress and days left | Yes |
| GET | /api/applications/:id | One application plan | Yes |
| DELETE | /api/applications/:id | Delete an application plan | Yes |
| POST | /api/applications/:id/requirements | Add a requirement `{ text }` (FR-09) | Yes |
| PUT | /api/applications/:id/requirements/:requirementId | Mark completed or pending `{ done }` (FR-09) | Yes |
| DELETE | /api/applications/:id/requirements/:requirementId | Remove a requirement (FR-09) | Yes |
| POST | /api/applications/:id/documents | Add a document `{ name }` (FR-10) | Yes |
| PUT | /api/applications/:id/documents/:documentId | Change status `{ status }`: Not started, In progress or Ready (FR-10) | Yes |
| DELETE | /api/applications/:id/documents/:documentId | Remove a document (FR-10) | Yes |
| PUT | /api/applications/:id/deadline | Save or remove the deadline `{ deadline, deadlineNote }` (FR-11) | Yes |
| GET | /api/applications/deadlines | Upcoming, passed and missing deadlines, nearest first (FR-11) | Yes |
| GET | /api/applications/:id/guidance | Official link and how-to-apply steps (FR-12) | Yes |

Protected routes need the header `Authorization: Bearer <token>`.

Example: `GET /api/programs?country=Germany&degree=MSc&subject=computer`

## Subject Search

The Subject box on Program Search shows suggestions while you type, with the number of programs for
each subject. You can use the mouse or the arrow keys and Enter. Short names also work: `CS` or `CSE`
finds all Computer Science programs, `SWE` or `SE` finds Software Engineering, `AI`, `IT` and
`Web` work the same way. The short names are kept in one place, `backend/utils/subjects.js`, and
Program Matching (FR-06) uses the same list, so a preference of "CS" finds Computer Science programs.
The Recommended page only shows programs in the preferred subject: AI shows AI programs, SWE shows Software
Engineering programs, and CS shows Computer Science programs (including AI and Web Engineering, which
are Computer Science subjects). Each program then gets a fit score out of 100: degree 30, subject 30,
country 20, budget 10 and CGPA 10. In the app this page is called **Recommended** (`/recommended`), so
it is not confused with the Eligibility check.

## Choosing a Program for AI Eligibility

The Eligibility page has Country, Degree and Subject filters (the CS / SWE short names work here
too). The Degree filter starts from the student's preferred degree, and the program list is grouped by
country. Every program card on Recommended also has a **Check Eligibility** button that
opens `/eligibility?program=<id>` with that program already selected.

## AI Scholarship Check

Every scholarship card has a **Check with AI** button. Gemini compares the student profile with the
scholarship (citizenship, degree level, CGPA, IELTS, requirements, deadline) and returns:
- `status`: Eligible, Partially Eligible or Not Eligible
- `matchedRequirements`, `missingRequirements` and `toVerify` (things the profile does not record,
  such as work experience or age)
- a short `summary`, which also says if the round is closed

The AI uses only the stored scholarship data, and Gemini returns a fixed JSON structure
(response schema). Both AI features share `backend/utils/gemini.js`, which retries once if Gemini fails.

## Program Data

`npm run seed` adds 27 real MSc and PhD programs in the countries Bangladeshi students choose most:
- USA: UT Dallas, Arizona State, University at Buffalo, Northeastern
- United Kingdom: Glasgow, Leeds, Nottingham, Manchester, Edinburgh, Sheffield, Birmingham
- Europe: Passau and TU Chemnitz (Germany), Aalto (Finland), TU Delft (Netherlands), KTH (Sweden),
  Politecnico di Milano (Italy)
- Others: University of Saskatchewan and Concordia (Canada), University of Tokyo (Japan), KAIST
  (South Korea), Universiti Malaya (Malaysia), UNSW (Australia)

Requirements, fees and links were taken from each official university page on 14 November 2026.

- `tuition` is an approximate yearly amount in USD, converted only for comparison and budget
  matching. The exact official fee in the original currency is in `tuitionNote`.
- When a university does not publish a yearly fee for international students, `tuition` is left
  empty and the app shows "See official website". These programs are not shown when a maximum
  tuition filter is used.
- Every program has its official link (`applicationUrl`) and a `lastVerified` date. Fees and
  requirements change every year, so always check the official website before applying.

`npm run seed-scholarships` adds 9 real scholarships that Bangladeshi students can apply for:
Chevening, Commonwealth Master's, Fulbright (Bangladesh), DAAD (including EPOS), Erasmus Mundus,
MEXT (Embassy Recommendation), Global Korea Scholarship, Australia Awards (Bangladesh) and
Türkiye Scholarships. The details were taken from each official website on 14 November 2026,
and every scholarship stores its official link and last verified date. Each card lists
what does not match the profile (degree level, CGPA) and the requirements to confirm on the official
website. For a full eligibility result, the student clicks Check with AI. Deadlines and amounts change every year, so always check the
official website before applying.

## Application Planning (Module 3)

On the Shortlist, every program and scholarship has a **Start Application** button. It creates one
application plan per item (clicking it again opens the same plan). The plan page has four parts:

- **Application Requirements (FR-09):** the official requirements, plus "Submit the application on the
  official website", as a checklist split into Pending and Completed. Students can add their own items.
- **Document Checklist (FR-10):** Passport, transcripts, degree certificate, English test report, CV,
  Statement of Purpose and recommendation letters (plus a research proposal for PhD), each marked Not
  started, In progress or Ready.
- **Application Deadline (FR-11):** the student saves the date from the official website. The
  Deadlines page lists all deadlines nearest first: red for 7 days or less, yellow for 30 days or less.
- **How to Apply (FR-12):** step-by-step guidance and the official website button.

The progress ("X% ready") counts completed requirements and documents marked Ready. EduPath does not
connect to university systems and does not send applications: students always apply on the official
website.

## Project Structure

```
backend/
  server.js                       Starts Express, connects routes
  db.js                           Connects to MongoDB
  utils/gemini.js                 Shared Gemini call (JSON schema and one retry) used by both AI checks
  utils/subjects.js               Subject short names (CS, SWE, AI...) used by search and matching
  seedPrograms.js                 Adds programs from its list (npm run seed)
  models/User.js                  Student schema (account, academic info, preferences)
  models/Program.js               Graduate program schema
  routes/userRoutes.js            /api/users URLs -> controller functions
  routes/programRoutes.js         /api/programs URL -> controller function
  controllers/userController.js   Register, login, get/update profile
  controllers/academicController.js    Save academic information
  controllers/preferenceController.js  Save study preferences
  controllers/programController.js     Search programs with filters
  controllers/eligibilityController.js AI eligibility check with Gemini (FR-05)
  controllers/matchController.js       Matching score for each program (FR-06)
  controllers/scholarshipController.js Scholarship search and eligibility (FR-07)
  controllers/shortlistController.js   Add, view and remove shortlist items (FR-08)
  models/Scholarship.js           Scholarship schema
  routes/eligibilityRoutes.js, matchRoutes.js, scholarshipRoutes.js, shortlistRoutes.js
  models/Application.js           Application plan schema: requirements, documents, deadline (Module 3)
  utils/applicationUtils.js       Find the student's plan, progress and days left
  controllers/applicationController.js Start, list, open and delete plans (Module 3 setup)
  controllers/requirementController.js Requirements tracker (FR-09)
  controllers/documentController.js    Document checklist (FR-10)
  controllers/deadlineController.js    Deadline planner (FR-11)
  controllers/guidanceController.js    Official link and guidance (FR-12)
  routes/applicationRoutes.js     /api/applications URLs
  seedScholarships.js             Adds real scholarships (npm run seed-scholarships)
  middleware/authMiddleware.js    Checks the JWT token before protected routes
  .env                            Secret settings (not uploaded to GitHub)
frontend/
  index.html                      The single HTML page React runs inside
  vite.config.js                  Dev server settings, forwards /api to the backend
  src/main.jsx                    Starts React
  src/App.jsx                     Navigation bar and page routes
  src/style.css                   All styling
  src/pages/Home.jsx              Landing page (logged out)
  src/pages/Register.jsx          Registration form
  src/pages/Login.jsx             Login form
  src/pages/Dashboard.jsx         "Hi, <name>" page after login
  src/pages/ProfileManagement.jsx Tabs: Profile / Academic Information / Study Preferences
  src/pages/Profile.jsx           Edit name and email
  src/pages/AcademicInfo.jsx      Academic information form (setup step 1 or edit)
  src/pages/StudyPreferences.jsx  Study preferences form (setup step 2 or edit)
  src/pages/ProgramSearch.jsx     Program search filters and result cards
  src/pages/EligibilityCheck.jsx  AI eligibility check (FR-05)
  src/pages/ProgramMatches.jsx    Recommended programs with fit score (FR-06)
  src/pages/Scholarships.jsx      Scholarship search with eligibility (FR-07)
  src/pages/Shortlist.jsx         Shortlist, comparison and Start Application (FR-08)
  src/pages/Applications.jsx      My Applications list with progress (Module 3)
  src/pages/ApplicationDetail.jsx Application plan page with the four parts below
  src/components/RequirementTracker.jsx Requirements checklist (FR-09)
  src/components/DocumentChecklist.jsx  Document checklist (FR-10)
  src/components/DeadlineEditor.jsx     Save the deadline (FR-11)
  src/pages/Deadlines.jsx         Deadline planner, nearest first (FR-11)
  src/components/ApplicationGuidance.jsx How to apply and official link (FR-12)
  src/utils/deadline.js           Date text and "days left" colours
```

## User Flow

```
Register -> Step 1: Academic Information -> Step 2: Study Preferences -> Dashboard ("Hi, <name>")
Login    -> Dashboard
Navbar (logged in): Home | Program Search | Eligibility | Recommended | Scholarships | Shortlist | Applications | Deadlines | ⋮ menu (Profile Management, Logout)
Shortlist -> Start Application -> Application plan (requirements, documents, deadline, how to apply)
```

## How a Request Flows

```
React page  --fetch("/api/...")-->  Vite proxy  -->  Express route
   --> (authMiddleware checks token)  --> controller  --> Mongoose model  --> MongoDB
   <-- JSON response (data or error message) shown on the page
```

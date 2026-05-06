# Easy Resume Builder

A modern, full-featured resume builder application for **Salesforce Experience Cloud (LWR)** built with **Lightning Web Components**. Create, edit, share, and download professional resumes — with dark mode, self-registration, and a responsive UI.

![Salesforce](https://img.shields.io/badge/Platform-Salesforce-00A1E0?logo=salesforce&logoColor=white)
![LWC](https://img.shields.io/badge/Built%20With-LWC-7B68EE)
![API](https://img.shields.io/badge/API%20Version-65.0-green)

---

## Screenshots

| Home Dashboard | Edit Resume | Public Resume View |
|:-:|:-:|:-:|
| ![Home](easy-resume-builder/screenshots/home-my-resume.png) | ![Edit](easy-resume-builder/screenshots/edit-resume.png) | ![View](easy-resume-builder/screenshots/public-resume.png) |

| PDF Download | Dark Mode | User Profile |
|:-:|:-:|:-:|
| ![PDF](easy-resume-builder/screenshots/pdf-download.png) | ![Dark](easy-resume-builder/screenshots/dark-mode.png) | ![Profile](easy-resume-builder/screenshots/user-profile.png) |

---

## Features

- **Self-Registration** — Users sign up directly on the site
- **4-Step Resume Wizard** — Guided form: Details → Skills → Experience → Certs & Links
- **Auto-Prefill on Edit** — Existing resume data loads automatically
- **Public/Private Toggle** — Share your resume with a unique URL or keep it private
- **PDF Download** — Clean, professionally structured resume PDF
- **Dark Mode** — Site-wide toggle, persists across sessions
- **Responsive** — Works on desktop, tablet, and mobile
- **Profile Management** — Edit name and phone from the site header

---

## Prerequisites

Before installing, ensure you have:

| Requirement | Details |
|-------------|---------|
| **Salesforce CLI (sf)** | [Install Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_install_cli.htm) |
| **Salesforce Org** | Developer Edition, Enterprise, or Unlimited with **Experience Cloud** (Digital Experiences) enabled |
| **Git** | Any recent version |
| **Node.js** (optional) | Only needed if you want to run local linting |

> **Important:** Your org must have at least one available Experience Cloud site license. To verify: Setup → Digital Experiences → Settings → Check "Enable Digital Experiences" is turned on.

---

## Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/RishabhPanwar/congenial-adventure.git
cd congenial-adventure
```

### Step 2: Authorize Your Salesforce Org

```bash
sf org login web --alias my-org --set-default
```

A browser window opens. Log in to your target org and grant access.

### Step 3: Deploy the Package

```bash
sf project deploy start --target-org my-org
```

This deploys everything inside `easy-resume-builder/` — custom objects, Apex classes, LWC components, permission sets, and site configuration.

> **Expected output:** Status: Succeeded with all components listed.

### Step 4: Assign Permission Set to Admin

```bash
sf org assign permset --name EasyResumeBuilder --target-org my-org
```

### Step 5: Create the Experience Cloud Site

> Skip this step if you already have a site named "MyResume".

1. Go to **Setup** → **Digital Experiences** → **All Sites**
2. Click **New**
3. Select **Build Your Own (LWR)** template
4. Enter name: **MyResume**
5. Click **Create**

### Step 6: Deploy Site Configuration

After the site exists, deploy the digital experience metadata:

```bash
sf project deploy start --source-dir easy-resume-builder/main/default/digitalExperiences --target-org my-org
sf project deploy start --source-dir easy-resume-builder/main/default/networks --target-org my-org
sf project deploy start --source-dir easy-resume-builder/main/default/sites --target-org my-org
```

### Step 7: Configure Pages in Experience Builder

Open Experience Builder:
- **Setup** → **Digital Experiences** → **All Sites** → Click **Builder** next to MyResume

Then configure:

| Page | What to do |
|------|------------|
| **Home** | Drag `c-resumeHome` into the main content area |
| **Article** | Create a new page with URL `article`, add `c-resumePage` component |
| **Theme Layout** | Go to Settings → Theme → Set header to `c-resumeHeader`, enable sticky header, hide footer |

### Step 8: Enable Self-Registration

In Experience Builder:
1. Click the **gear icon** (Settings) → **Administration**
2. Go to **Login & Registration**
3. Check **"Allow external users to self-register"**
4. Set Registration Handler to: **`ResumeSelfRegHandler`**
5. Save

### Step 9: Configure Guest User Permissions

1. In Experience Builder: **Settings** → **Administration** → **Pages**
2. Click **"Go to Force.com"**
3. Under **Public Access Settings**, click the guest user profile
4. Assign the **`EasyResumeBuilder_Guest`** permission set

> This allows unauthenticated users to view public resumes.

### Step 10: Publish the Site

```bash
sf community publish --name "MyResume" --target-org my-org
```

Or click the **Publish** button in Experience Builder.

### Step 11: Access Your Site

```
https://<your-domain>.my.site.com/MyResume
```

---

## Package Contents

### Custom Objects

| Object | Purpose |
|--------|---------|
| `Resume__c` | Master resume record (one per user) — stores name, title, contact, summary, URL slug, public flag |
| `Resume_Skill__c` | Skills with name and category |
| `Resume_Experience__c` | Work history — company, role, dates, description |
| `Resume_Certification__c` | Certifications — name, issuing org, date, credential URL |
| `Resume_Link__c` | Portfolio/social links — label, URL, icon |

### Apex Classes

| Class | Purpose |
|-------|---------|
| `ResumeController` | All CRUD operations, user profile, authentication, slug generation |
| `ResumeSelfRegHandler` | Handles new user registration on the Experience Cloud site |
| `AssignResumePermissionsHandler` | Auto-assigns community permission set on registration |

### Lightning Web Components (9 total)

| Component | Purpose |
|-----------|---------|
| `resumeHome` | Main dashboard — sidebar, resume card, profile, sharing controls |
| `resumeForm` | 4-step form wizard with repeaters, validation, date handling |
| `resumeHeader` | Site-wide header — branding, welcome text, theme toggle, profile, logout |
| `resumePage` | Public-facing resume view with PDF download |
| `resumeIntro` | Animated landing page for unauthenticated visitors |
| `resumeActionBar` | Download button for resume view |
| `resumeAccordionSection` | Expandable/collapsible content sections |
| `resumeSkills` | Skills sidebar display |
| `resumeUserDetails` | Contact info and avatar display |

### Permission Sets

| Permission Set | For |
|----------------|-----|
| `EasyResumeBuilder` | Internal admin users (full access) |
| `EasyResumeBuilder_Community` | Authenticated community members |
| `EasyResumeBuilder_Guest` | Guest/public users (read-only for shared resumes) |

---

## Data Model

```
Resume__c
├── Full_Name__c          (Text)
├── Title__c              (Text)
├── Email__c              (Email)
├── Phone__c              (Phone)
├── Location__c           (Text)
├── Summary__c            (Long Text Area)
├── Profile_Image_URL__c  (URL)
├── URL_Slug__c           (Text, Unique)
├── Is_Public__c          (Checkbox)
├── User__c               (Lookup → User)
│
├─── Resume_Skill__c
│    ├── Name             (skill name)
│    ├── Category__c      (e.g. Programming, Design)
│    └── Sort_Order__c    (display order)
│
├─── Resume_Experience__c
│    ├── Name             (company name)
│    ├── Role__c          (job title)
│    ├── Description__c   (responsibilities)
│    ├── Start_Date__c    (Date)
│    ├── End_Date__c      (Date)
│    ├── Is_Current__c    (Checkbox)
│    └── Sort_Order__c
│
├─── Resume_Certification__c
│    ├── Name             (certification name)
│    ├── Issuing_Organization__c
│    ├── Date_Achieved__c (Date)
│    ├── Credential_URL__c (URL)
│    └── Sort_Order__c
│
└─── Resume_Link__c
     ├── Name             (label, e.g. "LinkedIn")
     ├── URL__c           (URL)
     ├── Icon_Name__c     (SLDS icon name)
     └── Sort_Order__c
```

---

## How It Works

### User Journey

```
Visit Site → Register/Login → Create Resume (4 steps) → View → Share Link → Download PDF
                                    ↕
                              Edit Anytime (prefilled)
```

### Technical Architecture

- **Theme Layout** — `resumeHeader` sits in the site's theme layout for consistent header across all pages
- **Cross-Component Communication** — `window.dispatchEvent(CustomEvent)` for theme and profile events (components in separate shadow DOM trees)
- **Dark Theme** — Stored in `localStorage`, applied via CSS custom properties + `document.body` styles
- **Resume Save (Upsert)** — Checks if user already has a resume; updates parent + deletes/re-inserts child records
- **PDF Generation** — Opens a new window with a styled HTML resume template, triggers browser print-to-PDF
- **URL Slugs** — Auto-generated from name (e.g., "John Doe" → `john-doe`), uniqueness enforced

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Deploy fails with "missing type" | Ensure Experience Cloud is enabled in your org |
| "Resume not found" on public view | Check that `Is_Public__c` is enabled on the resume record |
| Login redirects to wrong page | Verify login page `startUrl` is `/MyResume` in site config |
| Guest users can't see public resumes | Assign `EasyResumeBuilder_Guest` to the guest user profile |
| Save fails with JSON error | Empty date fields were sending `""` — update to latest code |
| Dark theme doesn't persist | Clear browser cache and hard refresh |
| Registration handler error | Make sure `ResumeSelfRegHandler` is set in Login & Registration settings |
| Components not showing in Builder | Ensure components have `isExposed: true` in their meta XML |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Platform | Salesforce Experience Cloud (LWR) |
| Frontend | Lightning Web Components |
| Backend | Apex |
| Styling | Custom CSS with CSS Variables |
| PDF | Client-side HTML template + browser print |
| API Version | 65.0 |

---

## License

This project is open source. Feel free to use, modify, and distribute.

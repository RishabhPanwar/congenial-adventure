# Easy Resume Builder

A full-featured, modern resume builder application built on **Salesforce Experience Cloud (LWR)** using **Lightning Web Components**. Users can register, create/edit their professional resume, toggle public sharing, and download a clean PDF — all from a beautiful, responsive UI with dark mode support.

---

## Screenshots

### Home Page (Authenticated - My Resume)
![My Resume Dashboard](screenshots/home-my-resume.png)

The main dashboard shows your resume summary card with skill/experience/cert counts, public sharing toggle with a copyable link, and quick navigation.

### Edit Resume (Multi-Step Form)
![Edit Resume Form](screenshots/edit-resume.png)

A 4-step wizard to create or edit your resume:
1. **Personal Details** — Name, title, email, phone, location, professional summary
2. **Skills** — Add skills with categories
3. **Experience** — Add work history with date ranges and descriptions
4. **Certifications & Links** — Professional certifications and portfolio/social links

### Public Resume View
![Public Resume](screenshots/public-resume.png)

A clean, shareable resume page with sidebar skills, accordion sections for experience, certifications, and links.

### PDF Download
![PDF Resume](screenshots/pdf-download.png)

One-click download generates a professionally formatted resume PDF with structured sections, clean typography, and print-optimized layout.

### Dark Mode
![Dark Mode](screenshots/dark-mode.png)

Full site-wide dark theme toggle that persists across sessions. Applies to the header, sidebar, form inputs, cards, and all content areas.

### User Profile
![User Profile](screenshots/user-profile.png)

View and edit your Salesforce user profile (first name, last name, phone) directly from the site header.

---

## Features

- **Self-Registration** — New users can sign up directly from the site
- **Multi-Step Resume Form** — Guided 4-step wizard with validation
- **Real-Time Prefill** — Editing loads your existing resume data automatically
- **Public/Private Toggle** — Control who can see your resume with one click
- **Shareable URL** — Auto-generated slug-based URLs (e.g., `/article?slug=john-doe`)
- **PDF Download** — Generates a clean, structured PDF resume (not a print screenshot)
- **Dark Mode** — Site-wide theme toggle, persisted in localStorage
- **Responsive Design** — Works on desktop, tablet, and mobile
- **User Profile Management** — Edit name and phone from the header

---

## Package Contents

### Custom Objects

| Object | Description |
|--------|-------------|
| `Resume__c` | Main resume record (one per user) |
| `Resume_Skill__c` | Child: skills with name and category |
| `Resume_Experience__c` | Child: work experience with role, dates, description |
| `Resume_Certification__c` | Child: certifications with issuing org and credential URL |
| `Resume_Link__c` | Child: portfolio/social links with URL and icon |

### Apex Classes

| Class | Description |
|-------|-------------|
| `ResumeController` | Main controller — CRUD operations, user profile, authentication checks |
| `ResumeSelfRegHandler` | Custom self-registration handler for Experience Cloud |
| `AssignResumePermissionsHandler` | Assigns permission set on user registration |

### Lightning Web Components

| Component | Description |
|-----------|-------------|
| `resumeHome` | Main dashboard — sidebar nav, resume card, profile section, form |
| `resumeForm` | 4-step form wizard with dynamic repeaters and validation |
| `resumeHeader` | Site-wide header — brand, welcome message, theme toggle, profile, logout |
| `resumePage` | Public resume view page with PDF download |
| `resumeIntro` | Landing page for unauthenticated visitors |
| `resumeActionBar` | Download button bar on resume view |
| `resumeAccordionSection` | Collapsible content sections |
| `resumeSkills` | Skills display component (sidebar) |
| `resumeUserDetails` | User name, title, contact info display |

### Permission Sets

| Permission Set | Description |
|----------------|-------------|
| `EasyResumeBuilder` | Full access for internal users |
| `EasyResumeBuilder_Community` | Access for authenticated community users |
| `EasyResumeBuilder_Guest` | Read-only access for guest/public users |

### Digital Experience Site

- **Site Name:** MyResume
- **Type:** LWR (Lightning Web Runtime)
- **Theme Layout:** Scoped Header and Footer with `resumeHeader`
- **Pages:** Home, Login, Article (public resume view)

---

## Prerequisites

Before installing, make sure you have:

1. **Salesforce CLI** installed ([Install Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_install_cli.htm))
2. **A Salesforce org** with:
   - Experience Cloud (Communities) enabled
   - At least one available Experience Cloud site license
3. **Git** installed on your machine

---

## Installation Guide

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd LwcOrg
```

### Step 2: Authorize Your Salesforce Org

```bash
sf org login web --alias my-org --set-default
```

This opens a browser window. Log in to your Salesforce org and authorize access.

### Step 3: Deploy the Package

```bash
sf project deploy start --source-dir easy-resume-builder --target-org my-org
```

Wait for the deployment to succeed. You should see all metadata components listed as deployed.

### Step 4: Assign Permission Sets

Assign the permission set to your admin user:

```bash
sf org assign permset --name EasyResumeBuilder --target-org my-org
```

### Step 5: Create the Experience Cloud Site

> **Note:** If your org does NOT already have an Experience Cloud site named "MyResume", you need to create one manually before the digital experience metadata can be deployed.

1. Go to **Setup** > **Digital Experiences** > **All Sites**
2. Click **New** > Choose **Build Your Own (LWR)**
3. Name it **MyResume**
4. Click **Create**

### Step 6: Deploy the Digital Experience

If the site already exists or you just created it:

```bash
sf project deploy start --source-dir easy-resume-builder/main/default/digitalExperiences --target-org my-org
sf project deploy start --source-dir easy-resume-builder/main/default/networks --target-org my-org
sf project deploy start --source-dir easy-resume-builder/main/default/sites --target-org my-org
```

### Step 7: Configure the Site

1. **Open Experience Builder:**
   - Go to **Setup** > **Digital Experiences** > **All Sites**
   - Click **Builder** next to MyResume

2. **Set the Home Page Component:**
   - Navigate to the Home page
   - Drag `c-resumeHome` into the main content area
   - Or configure via the page settings

3. **Set the Theme Layout:**
   - Go to **Settings** (gear icon) > **Theme** > **Configure**
   - Under Header, add the `c-resumeHeader` component
   - Enable sticky header

4. **Configure the Article Page (Public Resume):**
   - Create a new page with URL `article`
   - Add `c-resumePage` component to it
   - This handles the `?slug=` URL parameter for public viewing

5. **Enable Self-Registration:**
   - In Experience Builder: **Settings** > **Administration** > **Login & Registration**
   - Enable "Allow external users to self-register"
   - Set the registration handler to `ResumeSelfRegHandler`

6. **Configure Guest User Access:**
   - Go to **Settings** > **Administration** > **Pages** > **Go to Force.com**
   - Under **Public Access Settings**, assign the `EasyResumeBuilder_Guest` permission set to the guest user profile

7. **Assign Community Permission Set:**
   - For each registered community user, assign `EasyResumeBuilder_Community`
   - Or use the `AssignResumePermissionsHandler` trigger which does this automatically on registration

### Step 8: Publish the Site

```bash
sf community publish --name "MyResume" --target-org my-org
```

Or click **Publish** in the Experience Builder.

### Step 9: Access Your Site

Your site will be available at:
```
https://<your-domain>.my.site.com/MyResume
```

---

## Data Model

```
Resume__c (Master)
├── Full_Name__c (Text)
├── Title__c (Text)
├── Email__c (Email)
├── Phone__c (Phone)
├── Location__c (Text)
├── Summary__c (Long Text Area)
├── Profile_Image_URL__c (URL)
├── URL_Slug__c (Text, Unique, External ID)
├── Is_Public__c (Checkbox)
├── User__c (Lookup → User)
│
├── Resume_Skill__c (Child)
│   ├── Name (Text - skill name)
│   ├── Category__c (Text)
│   └── Sort_Order__c (Number)
│
├── Resume_Experience__c (Child)
│   ├── Name (Text - company name)
│   ├── Role__c (Text)
│   ├── Description__c (Long Text Area)
│   ├── Start_Date__c (Date)
│   ├── End_Date__c (Date)
│   ├── Is_Current__c (Checkbox)
│   └── Sort_Order__c (Number)
│
├── Resume_Certification__c (Child)
│   ├── Name (Text - cert name)
│   ├── Issuing_Organization__c (Text)
│   ├── Date_Achieved__c (Date)
│   ├── Credential_URL__c (URL)
│   └── Sort_Order__c (Number)
│
└── Resume_Link__c (Child)
    ├── Name (Text - label)
    ├── URL__c (URL)
    ├── Icon_Name__c (Text)
    └── Sort_Order__c (Number)
```

---

## How It Works

### User Flow

1. **Visit the site** → See the intro/landing page
2. **Register/Login** → Redirected to the Home page
3. **Create Resume** → Fill the 4-step form and save
4. **View Resume** → See your formatted resume
5. **Share** → Toggle public access and copy the shareable link
6. **Download PDF** → Click download for a structured resume PDF
7. **Edit** → Go to Edit Resume tab; existing data is prefilled

### Architecture

- **Theme Layout** — `resumeHeader` lives in the site's theme layout, providing consistent header across all pages
- **Cross-Component Communication** — Uses `window.dispatchEvent(CustomEvent)` for theme changes and profile navigation (since components are in different shadow DOM trees)
- **Dark Theme** — Persisted via `localStorage`, applied via CSS custom properties and `document.body` style manipulation
- **Resume Upsert** — On save, the controller checks if a resume already exists for the user. If yes, it updates the parent and deletes/re-inserts all child records. If no, it creates everything fresh.
- **URL Slug** — Auto-generated from the user's full name (lowercased, hyphenated, unique)

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Resume not found" on public view | Make sure the resume's `Is_Public__c` is checked |
| Login redirects to wrong page | Check the login page's `startUrl` is set to `/MyResume` |
| Guest users can't view public resumes | Assign `EasyResumeBuilder_Guest` permission set to the guest user profile |
| Save fails with JSON error | Ensure date fields are not empty strings (fixed in latest version) |
| Dark theme doesn't apply | Clear browser cache and hard refresh |
| Registration fails | Verify `ResumeSelfRegHandler` is set as the registration handler in site admin |

---

## Tech Stack

- **Platform:** Salesforce Experience Cloud (LWR)
- **Frontend:** Lightning Web Components (LWC)
- **Backend:** Apex Controllers
- **Styling:** Custom CSS with CSS Variables (no external libraries)
- **PDF:** Client-side HTML template + browser print-to-PDF
- **API Version:** 65.0

---

## License

This project is open source. Feel free to use, modify, and distribute.

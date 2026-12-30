# Perfect Travels - Multi-page website and admin dashboard

This is a locally runnable website project. It is **not hosted or deployed**.

## Technology

- HTML templates: EJS
- Styling: CSS
- Browser interactions: JavaScript
- Backend: Node.js + Express
- Database: SQLite
- Password hashing: bcrypt
- Session storage: SQLite
- Customer export: CSV and Excel (.xlsx)
- Image uploads: local `public/uploads` folder

## Pages

Public:
- `/` - Home
- `/packages` - All tour packages
- `/package/package-slug` - Individual package page
- `/gallery` - Photo gallery
- `/login` - Admin login

Admin (login required):
- `/admin` - Overview
- `/admin/packages` - Add, edit, publish, hide and delete packages
- `/admin/gallery` - Upload and delete gallery photos
- `/admin/reviews` - Approve, hide and delete reviews
- `/admin/enquiries` - View and update customer enquiries
- `/admin/export/csv` - Download customer enquiries as CSV
- `/admin/export/xlsx` - Download customer enquiries as Excel
- `/admin/settings` - Edit business details and homepage text
- `/admin/password` - Change administrator password

## Run locally on Windows

### 1. Install Node.js

Install the current Node.js LTS version from https://nodejs.org/ . During installation, keep the option to add Node to PATH enabled.

### 2. Open the project folder

Extract the ZIP. Open the extracted `perfect-travels-platform` folder in VS Code.

### 3. Install dependencies

Open the VS Code terminal in this folder and run:

```bash
npm install
```

### 4. Create the environment file

Copy `.env.example` and rename the copy to `.env`.

Change these values in `.env`:
- `SESSION_SECRET`: a long, random secret string (at least 32 characters).
- `ADMIN_USERNAME`: your chosen administrator username.
- `ADMIN_PASSWORD`: a unique password with at least 12 characters.

Do not share `.env` or upload it to GitHub.

### 5. Add the starter tour packages and gallery photos

Run this once to add the five packages carried over from your earlier website and five sample gallery photographs:

```bash
npm run seed
```

You can later edit or delete these from the admin dashboard.

### 6. Create your admin account

Run:

```bash
npm run create-admin
```

This creates the admin account using the username and password in `.env`. There is no default public admin password.

### 7. Start the website

Run:

```bash
npm start
```

Open:

- Public website: http://localhost:3000
- Admin login: http://localhost:3000/login

Stop the local server by pressing `Ctrl + C` in the terminal.

## How the admin dashboard works

### Packages
Open Admin → Packages → Add package. You can edit the title, URL slug, duration, price, short and full descriptions, itinerary, inclusions, exclusions, booking notes, brochure URL, photograph, featured status and visibility.

Use one itinerary step per line. The individual package page displays the itinerary as entered.

### Gallery
Upload JPG, PNG, WEBP or GIF images up to 5 MB. Photos are stored in `public/uploads`.

### Reviews
Visitors can submit reviews on the homepage. They remain pending until the admin approves them. Approved reviews appear publicly.

### Customer enquiries
Enquiries sent through the package page are saved in SQLite. Admin can update status: New, Contacted, Booked or Closed.

Use Export CSV or Export Excel to download enquiry data. Treat these exports as confidential personal data.

### Website settings
Admin can update the business name, operator, phone, WhatsApp number, email, address, Instagram link and homepage heading/description.

## Important security and operational notes

1. This project is a starter implementation, not a completed security audit.
2. Before public hosting, use HTTPS, a strong unique session secret, secure backups, server-side monitoring, and a production database backup plan.
3. Keep Node.js and dependencies updated. Review upload handling and hosting limits before public deployment.
4. Customer names, phone numbers, email addresses and travel plans are personal data. Only authorised staff should access them. Export files should be stored securely and deleted when no longer needed.
5. Add a privacy notice and obtain appropriate consent before collecting customer information. Explain how the data is used and how customers can contact the business about it.
6. The admin account is created from `.env`; change the password from Admin → Change password after first login.
7. The current dashboard has one administrator role. Multi-user roles, payment processing, automated booking confirmation, email notifications and cloud image storage are not included.
8. Keep regular copies of `data/travels.db` and `public/uploads`. These contain business and customer records.
9. The included logo is from the supplied initial project. Sample online photographs should be replaced with images you own or have permission to use.

## Existing package information

The database is seeded with the five packages from the previous Perfect Travels code. Check every fare, duration, itinerary, image and booking term in the admin dashboard before making the website public. Some original package details were incomplete and are marked for you to update.

## Troubleshooting

- If `npm` is not recognised, close and reopen the terminal after installing Node.js.
- If port 3000 is busy, change `PORT` in `.env`.
- If an image upload fails, check the 5 MB limit and file type.
- If login fails, rerun `npm run create-admin` after checking the `.env` username and password.
- If package data needs resetting, back up `data/travels.db` first. Do not delete it unless you intentionally want a fresh database.

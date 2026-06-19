# Srinivasa Boys Hostel

Full-stack hostel management website using HTML, CSS, JavaScript, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt and PDFKit.

## Setup

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your MongoDB Atlas connection string and replace all placeholder secrets in `.env`.
5. Run `npm run seed` once to create the secure admin account, starter rooms and first announcement.
6. Run `npm start`.
7. Open `http://localhost:5000`.

The admin dashboard is available at `http://localhost:5000/admin-login.html`. Sign in with the `ADMIN_USERNAME` and `ADMIN_PASSWORD` values configured before running the seed command.

## Local MongoDB Compass

For local development, use `mongodb://127.0.0.1:27017/srinivasa_boys_hostel` as the connection string. After running `npm run seed`, open the same connection in MongoDB Compass and select the `srinivasa_boys_hostel` database.

## Atlas Checklist

- Create an Atlas database user with a strong password.
- Allow access only from your deployment server IP where possible.
- Use a separate production `JWT_SECRET` with at least 24 random characters.
- Keep `.env` private. It is intentionally excluded by `.gitignore`.

## Included Features

- Responsive public pages, dark mode, mobile menu, gallery lightbox and SEO metadata
- Live room availability from MongoDB
- Student registration with photo upload and automatic student ID
- PhonePe, Google Pay, Paytm and cash payment records
- Printable and downloadable PDF receipts
- JWT-protected admin dashboard with hashed admin password
- Student search, update, delete, room allocation and release
- Occupancy monitoring, revenue charts, monthly reporting and CSV exports
- Hostel announcements and stored contact inquiries

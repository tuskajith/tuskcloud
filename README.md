# File Manager - Admin & User Dashboard

A modern, full-stack file management system built with Next.js, MySQL, Prisma ORM, and AWS S3. This application provides separate dashboards for administrators and users to manage files with secure storage and password protection.

## Features

### Admin Features
- ✅ Create, view, edit, and delete users
- ✅ Set custom storage limits per user (in GB)
- ✅ Monitor storage usage with interactive charts (Bar and Pie charts)
- ✅ View real-time activity logs
- ✅ Access user dashboards directly
- ✅ View detailed user statistics
- ✅ Use sidebar tabs (Dashboard, Files, Users, Activity) for quick navigation
- ✅ Upload, share, and organize files/folders directly from the admin panel

### User Features
- ✅ Secure login with Employee ID and password
- ✅ Upload files with drag-and-drop interface
- ✅ Password-protect files during upload
- ✅ View storage usage with circular progress meter
- ✅ Create folders, navigate between them, and upload files inside
- ✅ Delete empty folders directly from the dashboard
- ✅ Share files via copyable time-limited links
- ✅ Download files (with password verification for protected files)
- ✅ Delete files
- ✅ Select multiple files and delete in bulk
- ✅ Sort files by date, size, or type
- ✅ View file details (size, type, upload date)

### UI/UX Features
- ✅ Modern, clean dashboard design
- ✅ Dark/Light mode toggle
- ✅ Fully responsive (desktop, tablet, mobile)
- ✅ Smooth animations with Framer Motion
- ✅ Interactive charts with Recharts
- ✅ Real-time storage usage visualization

## Tech Stack

- **Frontend**: Next.js 15+, React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MySQL with Prisma ORM
- **Storage**: AWS S3
- **Authentication**: JWT (JSON Web Tokens)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm/yarn
- MySQL database
- AWS account with S3 bucket created
- AWS Access Key ID and Secret Access Key

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="mysql://user:password@localhost:3306/filemanager"

   # JWT Secret
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

   # AWS S3 Configuration
   AWS_ACCESS_KEY_ID="your-aws-access-key-id"
   AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
   AWS_REGION="us-east-1"
   AWS_S3_BUCKET_NAME="your-bucket-name"

   # Admin Credentials (for initial setup)
   ADMIN_EMPLOYEE_ID="admin"
   ADMIN_PASSWORD="admin123"

   # Next.js
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**:
   ```bash
   # Generate Prisma Client
   npm run prisma:generate

   # Run migrations
   npm run prisma:migrate
   ```

5. **Create an admin user** (optional - you can create it via Prisma Studio or directly in the database):
   ```bash
   npm run prisma:studio
   ```
   Or create it programmatically using a seed script or directly in MySQL.

6. **Start the development server**:
   ```bash
   npm run dev
   ```

7. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Initial Setup

### Creating the First Admin User

You can create the first admin user in several ways:

1. **Using Prisma Studio**:
   ```bash
   npm run prisma:studio
   ```
   Then manually create a user with `role: "admin"` and a hashed password.

2. **Using a seed script** (create `prisma/seed.js`):
   ```javascript
   const { PrismaClient } = require('@prisma/client')
   const bcrypt = require('bcryptjs')
   const prisma = new PrismaClient()

   async function main() {
     const hashedPassword = await bcrypt.hash('admin123', 10)
     await prisma.user.create({
       data: {
         employeeId: 'admin',
         password: hashedPassword,
         role: 'admin',
         storageLimit: 10737418240, // 10GB
       },
     })
   }

   main()
     .catch(console.error)
     .finally(() => prisma.$disconnect())
   ```

3. **Directly in MySQL**:
   ```sql
   INSERT INTO users (id, employeeId, password, role, storageLimit, storageUsed, createdAt, updatedAt)
   VALUES (
     'admin-id',
     'admin',
     '$2a$10$hashedpasswordhere', -- Use bcrypt to hash your password
     'admin',
     10737418240,
     0,
     NOW(),
     NOW()
   );
   ```

## Project Structure

```
filemanager/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── admin/             # Admin dashboard pages
│   │   │   ├── page.js
│   │   │   └── users/
│   │   │       └── [id].js
│   │   ├── user/              # User dashboard pages
│   │   │   └── dashboard/
│   │   │       └── page.js
│   │   ├── login/             # Login page
│   │   │   └── page.js
│   │   ├── api/               # API routes
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   └── files/
│   │   └── layout.js
│   ├── components/
│   │   ├── admin/             # Admin components
│   │   ├── user/              # User components
│   │   └── ui/                # Reusable UI components
│   ├── lib/                   # Library files
│   │   ├── prisma.js
│   │   ├── s3Client.js
│   │   └── auth.js
│   └── utils/                 # Utility functions
├── .env                       # Environment variables
├── package.json
└── README.md
```

## Usage

### Admin Dashboard

1. Log in with admin credentials
2. View all users and their storage usage
3. Create new users with custom storage limits
4. Monitor system-wide statistics with charts
5. View activity logs
6. Access individual user dashboards

### User Dashboard

1. Log in with Employee ID and password
2. View storage usage with visual meter
3. Upload files (drag-and-drop or click to select)
4. Optionally password-protect files during upload
5. Download files (enter password if protected)
6. Delete files
7. Sort files by date, size, or type

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify current session
- `POST /api/auth/logout` - Logout

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/[id]` - Get user details
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user
- `GET /api/users/stats` - Get storage statistics

### Files
- `GET /api/files` - Get user's files
- `POST /api/files` - Upload file
- `GET /api/files/[id]` - Get download URL
- `DELETE /api/files/[id]` - Delete file

## AWS S3 Setup

1. Create an S3 bucket in your AWS account
2. Configure bucket permissions (ensure your AWS credentials have read/write access)
3. Update `.env` with your AWS credentials and bucket name
4. Files are stored in the structure: `assets/{employeeID}/{filename}`

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Password-protected file downloads
- Role-based access control (Admin/User)
- Secure file storage on AWS S3
- Signed URLs for file downloads

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run Prisma Studio
npm run prisma:studio

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate
```

## Production Deployment

1. Set up a production MySQL database
2. Configure environment variables on your hosting platform
3. Run database migrations
4. Build the application: `npm run build`
5. Start the production server: `npm start`

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please open an issue on the repository.

# tuskcloud

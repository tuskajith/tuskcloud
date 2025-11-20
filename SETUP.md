# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="mysql://user:password@localhost:3306/filemanager"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET_NAME="your-bucket-name"
ADMIN_EMPLOYEE_ID="admin"
ADMIN_PASSWORD="admin123"
NEXTAUTH_URL="http://localhost:3000"
```

## Step 3: Set Up Database

1. Create a MySQL database named `filemanager` (or your preferred name)
2. Update the `DATABASE_URL` in `.env` with your database credentials

## Step 4: Run Database Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

## Step 5: Seed Initial Data (Optional)

This will create an admin user and a sample user:

```bash
npm run prisma:seed
```

**Default Admin Credentials:**
- Employee ID: `admin`
- Password: `admin123`

**Sample User Credentials:**
- Employee ID: `user001`
- Password: `user123`

## Step 6: Configure AWS S3

1. Create an S3 bucket in your AWS account
2. Ensure your AWS credentials have the following permissions:
   - `s3:PutObject`
   - `s3:GetObject`
   - `s3:DeleteObject`
   - `s3:ListBucket`
3. Update the AWS credentials in your `.env` file

## Step 7: Start Development Server

```bash
npm run dev
```

## Step 8: Access the Application

Open your browser and navigate to:
- **Login Page**: http://localhost:3000/login
- **Admin Dashboard**: http://localhost:3000/admin (after logging in as admin)
- **User Dashboard**: http://localhost:3000/user/dashboard (after logging in as user)

## Troubleshooting

### Database Connection Issues
- Verify your MySQL server is running
- Check that the database exists
- Verify credentials in `DATABASE_URL`

### AWS S3 Issues
- Verify your AWS credentials are correct
- Check that the bucket name is correct
- Ensure your IAM user has the necessary S3 permissions

### Authentication Issues
- Make sure `JWT_SECRET` is set in `.env`
- Clear browser cookies and try logging in again

### Prisma Issues
- Run `npm run prisma:generate` after schema changes
- Run `npm run prisma:migrate` to apply migrations

## Next Steps

1. Change the default admin password after first login
2. Create additional users through the admin dashboard
3. Customize storage limits per user
4. Start uploading and managing files!


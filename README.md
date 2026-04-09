# Fake VeriBridge Gen

Convert any URL into a verification link that displays a VeriBridge-like page with the URL in an iframe.

## Features

- Generate permanent verification links
- Links persist across server restarts
- Deployable to Vercel

## Setup

1. Clone or download the project.

2. Install dependencies:
   ```
   npm install
   ```

3. Set up MongoDB:
   - If you haven't already, follow the MongoDB Atlas setup guide
   - Edit the `.env` file and replace `<db_password>` with your actual database password
   - The connection string is already configured

4. For local development:
   ```
   npm start
   ```
   Visit http://localhost:3000

5. For Vercel deployment:
   - Push to GitHub
   - Deploy to Vercel
   - Set `MONGODB_URI` in Vercel environment variables (same as in .env but with real password)

## Usage

- Enter any URL in the input field
- Click "Generate Link"
- Copy the generated verification link
- Share it - it will work permanently

## Note

This is a fake VeriBridge generator for demonstration purposes. The verification page mimics VeriBridge but loads the provided URL in an iframe.
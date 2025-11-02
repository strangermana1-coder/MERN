# Seed Data Guide

This document explains how to populate the Jobnest database with test data for testing and development.

## Running the Seed Script

### Prerequisites
1. MongoDB must be running (local or Atlas)
2. Backend dependencies installed: `cd backend && npm install`
3. Backend `.env` file configured with correct `MONGODB_URI`

### Steps

1. **Make sure MongoDB is running**
   - Local: Start MongoDB service
   - Atlas: Ensure connection string is correct in `.env`

2. **Run the seed script**
   ```bash
   cd backend
   npm run seed
   ```

   Or directly:
   ```bash
   cd backend
   node seed.js
   ```

3. **Verify success**
   - You should see: `✅ Database seeded successfully!`
   - The script will display all created test accounts

## Test Accounts Created

### Job Seekers

#### John Doe
- **Email:** `john.doe@example.com`
- **Password:** `password123`
- **Skills:** JavaScript, React, Node.js, MongoDB, Express.js
- **Preferences:** Full-time, Remote, New York area
- **Profile:** Complete with personality assessment and social media links

#### Jane Smith
- **Email:** `jane.smith@example.com`
- **Password:** `password123`
- **Skills:** Python, Django, PostgreSQL, AWS, Docker
- **Preferences:** Full-time, On-site, San Francisco area
- **Profile:** Complete with personality assessment

#### Mike Johnson
- **Email:** `mike.johnson@example.com`
- **Password:** `password123`
- **Skills:** Java, Spring Boot, MySQL, Kubernetes, Microservices
- **Preferences:** Full-time, Remote, anywhere
- **Profile:** Complete with personality assessment

### Employers

#### TechCorp Solutions
- **Email:** `hr@techcorp.com`
- **Password:** `password123`
- **Company:** TechCorp Solutions
- **Description:** Leading technology solutions provider specializing in energy management systems
- **Culture:** Collaborative, innovative environment
- **Values:** Innovation, Sustainability, Teamwork, Excellence, Integrity

#### Energy Solutions Inc.
- **Email:** `recruiter@energysolutions.com`
- **Password:** `password123`
- **Company:** Energy Solutions Inc.
- **Description:** Growing startup focused on smart grid technologies
- **Culture:** Fast-paced, mission-driven
- **Values:** Innovation, Sustainability, Growth, Impact

#### GreenPower Utilities
- **Email:** `hiring@greenpower.com`
- **Password:** `password123`
- **Company:** GreenPower Utilities
- **Description:** Established utility company transitioning to renewable energy
- **Culture:** Stable, supportive environment
- **Values:** Stability, Professional Growth, Sustainability, Community

## Data Created

### Job Postings (5 jobs)
1. **Senior Full Stack Developer** (TechCorp Solutions)
   - Skills: JavaScript, React, Node.js, MongoDB, Express.js
   - Location: New York, NY (Remote)
   - Salary: $70,000 - $90,000

2. **Backend Developer - Python/Django** (Energy Solutions Inc.)
   - Skills: Python, Django, PostgreSQL, AWS
   - Location: San Francisco, CA
   - Salary: $75,000 - $95,000

3. **Java Developer - Microservices** (GreenPower Utilities)
   - Skills: Java, Spring Boot, MySQL, Microservices
   - Location: Remote
   - Salary: $80,000 - $100,000

4. **React Developer - Energy Management** (TechCorp Solutions)
   - Skills: JavaScript, React, Redux, TypeScript
   - Location: Remote
   - Salary: $65,000 - $85,000

5. **DevOps Engineer** (Energy Solutions Inc.)
   - Skills: AWS, Docker, Kubernetes, CI/CD, Python
   - Location: San Francisco, CA (Remote)
   - Salary: $85,000 - $105,000

### Connections
- John Doe ↔ Jane Smith (accepted)
- John Doe ↔ TechCorp Solutions (accepted)
- Jane Smith → Energy Solutions Inc. (pending request)

### Messages/Conversations
- John and Jane have exchanged messages
- John has messaged TechCorp Solutions (with reply)
- Jane has messaged Energy Solutions Inc.

### Job Applications
- John Doe applied to Senior Full Stack Developer (pending)
- Jane Smith applied to Backend Developer (reviewed)
- Mike Johnson applied to Java Developer (pending)

## Testing Different Features

### As a Job Seeker (Login with John, Jane, or Mike)

1. **View Matched Jobs**
   - Login and go to Jobs page
   - See jobs sorted by relevance match score
   - Jobs matching your skills will show higher relevance

2. **Apply for Jobs**
   - Click on a job to view details
   - Click "Apply Now" button
   - See application confirmation

3. **Connect with Users**
   - Go to Connections page
   - View existing connections
   - Send connection requests to other users

4. **Send Messages**
   - Go to Messages page
   - View existing conversations
   - Send messages to connected users

5. **Update Profile**
   - Go to Profile page
   - Update skills, preferences, or upload resume

### As an Employer (Login with TechCorp, Energy Solutions, or GreenPower)

1. **View Job Postings**
   - See all jobs posted by your company
   - View applications received

2. **Create New Job Posting**
   - Click "Post Job" in navigation
   - Fill in job details
   - Create and publish job

3. **View Applications**
   - See applicants who applied to your jobs
   - View their profiles and skills

4. **Connect with Job Seekers**
   - Browse profiles in Connections
   - Send connection requests
   - Message potential candidates

## Resetting the Database

To clear and reseed the database:

1. Stop the backend server (Ctrl+C)
2. Run the seed script again:
   ```bash
   cd backend
   npm run seed
   ```

The seed script automatically clears all existing data before creating new test data.

## Customizing Seed Data

To modify the seed data:

1. Open `backend/seed.js`
2. Edit the data objects (users, profiles, jobs, etc.)
3. Save and run: `npm run seed`

## Troubleshooting

### "MongoDB connection error"
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env` file
- Verify MongoDB connection string is correct

### "Cannot find module" errors
- Run `npm install` in backend directory
- Ensure all dependencies are installed

### Data not appearing after seed
- Check if seed script ran successfully
- Verify MongoDB connection
- Check browser console for API errors
- Ensure backend server is running

## Notes

- All passwords are: `password123`
- The seed script clears existing data before seeding
- Job applications are automatically linked to jobs
- Connections and messages are created between seed users
- Some jobs have applications already submitted for testing

Enjoy testing! 🚀



# Jobnest Backend API

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_token_here>
```

## Endpoints

### Authentication

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "job_seeker" // or "employer"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "<JWT_token>",
  "user": {
    "id": "<user_id>",
    "email": "user@example.com",
    "role": "job_seeker"
  }
}
```

#### POST /auth/login
Login to existing account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "<JWT_token>",
  "user": {
    "id": "<user_id>",
    "email": "user@example.com",
    "role": "job_seeker"
  }
}
```

#### GET /auth/me
Get current user information (requires authentication).

### Profiles

#### POST /profiles
Create a profile (requires authentication).

**Job Seeker Request Body (multipart/form-data):**
- name: string (required)
- skills: string (comma-separated)
- resume: file (optional)
- coverLetter: file (optional)
- preferences: JSON object
- personalityAssessment: JSON string (optional)

**Employer Request Body (multipart/form-data):**
- companyName: string (required)
- companyLogo: file (optional)
- companyDescription: string
- companyCulture: string
- companyValues: string (comma-separated)
- jobPreferences: JSON object

#### GET /profiles/me
Get current user's profile (requires authentication).

#### PUT /profiles/me
Update current user's profile (requires authentication).

#### GET /profiles
Get all profiles (requires authentication).

### Jobs

#### GET /jobs
Get all job openings with matching for job seekers (requires authentication).

**Response:**
```json
{
  "jobs": [
    {
      "_id": "<job_id>",
      "title": "Job Title",
      "description": "Job description...",
      "company": {
        "companyName": "Company Name",
        "companyLogo": "path/to/logo"
      },
      "skillsRequired": ["Skill1", "Skill2"],
      "salaryRange": "$50,000 - $70,000",
      "relevanceScore": 85
    }
  ]
}
```

#### GET /jobs/:jobId
Get single job by ID (requires authentication).

#### POST /jobs
Create a job posting (requires authentication, employer only).

**Request Body:**
```json
{
  "title": "Job Title",
  "description": "Job description...",
  "skillsRequired": ["Skill1", "Skill2"],
  "salaryRange": "$50,000 - $70,000",
  "location": "New York, NY",
  "jobType": "full-time",
  "remote": false
}
```

#### POST /jobs/:jobId/apply
Apply for a job (requires authentication, job seeker only).

**Response:**
```json
{
  "message": "Application submitted successfully. You will receive a confirmation email shortly.",
  "application": {
    "applicant": "<profile_id>",
    "status": "pending",
    "appliedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### GET /jobs/employer/my-jobs
Get all jobs posted by current employer (requires authentication, employer only).

### Connections

#### POST /connections
Send connection request (requires authentication).

**Request Body:**
```json
{
  "user_id": "<profile_id>"
}
```

#### PUT /connections/:connectionId/accept
Accept connection request (requires authentication).

#### GET /connections/me
Get all connections for current user (requires authentication).

#### GET /connections/pending
Get pending connection requests (requires authentication).

### Messages

#### POST /messages
Send a message (requires authentication).

**Request Body:**
```json
{
  "recipient_id": "<profile_id>",
  "message": "Hello, let's connect!"
}
```

#### GET /messages/conversations
Get all conversations for current user (requires authentication).

#### GET /messages/:userId
Get messages with a specific user (requires authentication).

#### PUT /messages/:messageId/read
Mark message as read (requires authentication).

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message"
}
```

Common HTTP status codes:
- 400: Bad Request (invalid input)
- 401: Unauthorized (authentication required/invalid)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Internal Server Error



# Troubleshooting Guide - Jobnest

## Common Issues and Solutions

### 1. Job Application Error

**Issue:** "Error applying for job" appears when trying to apply.

**Possible Causes:**
- Skills don't match the job requirements
- Preferences don't match (if preferences are set)
- Email service not configured (doesn't block application, just doesn't send email)
- Missing profile data

**Solutions:**

1. **Check Skills Match:**
   - Ensure your profile has skills that match the job
   - At least one skill must match for application to succeed

2. **Check Preferences:**
   - If you've set job preferences (job type, remote, location), ensure they match the job
   - You can update preferences in your profile if needed

3. **Verify Profile Completeness:**
   - Make sure you have completed your profile
   - Ensure you have taken the personality assessment

4. **Email Service:**
   - Application will succeed even if email fails
   - For email to work, configure SMTP in `.env`:
     ```
     SMTP_HOST=smtp.example.com
     SMTP_PORT=587
     SMTP_USER=your_email@example.com
     SMTP_PASS=your_password
     EMAIL_FROM=noreply@jobnest.com
     ```

### 2. Login Issues

**Issue:** "Invalid credentials" when logging in.

**Solutions:**
- Run the seed script again: `cd backend && npm run seed`
- Make sure you're using the correct password: `password123`
- Check that MongoDB is running
- Verify email format (case-insensitive)

### 3. Profile Creation Error

**Issue:** Profile creation fails with validation error.

**Solutions:**
- Ensure all required fields are filled:
  - Name (required)
  - Skills (required - at least one)
- For file uploads, ensure files are valid format (PDF, DOC, DOCX)
- Check file size (max 5MB)

### 4. Jobs Not Showing

**Issue:** No jobs appear or jobs are filtered out.

**Solutions:**
- Make sure your profile has skills that match available jobs
- Complete your personality assessment
- Check if your preferences are too restrictive
- Update your skills in your profile

### 5. Cannot Apply for Job

**Issue:** Application button disabled or shows error.

**Solutions:**
- Check if job matches your skills (must have at least one matching skill)
- Verify preferences match (if preferences are set)
- Ensure you're logged in as a job seeker
- Complete your profile and personality assessment

### 6. Email Not Received

**Issue:** Confirmation email not received after application.

**Solutions:**
- In development, emails are logged to console - check backend terminal
- For production, configure SMTP settings in `.env`
- Application succeeds even if email fails
- Check spam/junk folder if SMTP is configured

### 7. Personality Assessment Not Completing

**Issue:** Assessment doesn't save or shows error.

**Solutions:**
- Answer all 8 questions before submitting
- Ensure you have a profile created first
- Check browser console for errors
- Try refreshing and starting assessment again

## Debugging Steps

1. **Check Backend Logs:**
   - Look at terminal where backend is running
   - Check for error messages or stack traces
   - Verify database connection

2. **Check Frontend Console:**
   - Open browser DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed API calls

3. **Verify Database:**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Run seed script to populate test data

4. **Verify Dependencies:**
   - Run `npm install` in both `backend` and `frontend`
   - Check if nodemailer is installed: `cd backend && npm list nodemailer`

## Getting Help

If issues persist:
1. Check terminal logs for detailed error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is running and accessible
4. Try running seed script to reset test data
5. Check that all required npm packages are installed



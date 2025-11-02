// Seed script - populates database with test data
// Run with: node seed.js (make sure MongoDB is running)

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Note: We don't need bcrypt here - User model handles password hashing

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Profile = require('./models/Profile');
const Job = require('./models/Job');
const Connection = require('./models/Connection');
const Message = require('./models/Message');

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobnest';

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Profile.deleteMany({});
    await Job.deleteMany({});
    await Message.deleteMany({});
    
    // Drop Connection collection completely to remove old indexes
    try {
      await Connection.collection.drop();
      console.log('✅ Dropped Connection collection (removes old indexes)');
    } catch (e) {
      // Collection might not exist, just clear documents
      await Connection.deleteMany({});
      console.log('ℹ️  Connection collection cleared');
    }
    
    // Ensure Connection model has correct indexes (recreated automatically by Mongoose)
    try {
      await Connection.createIndexes();
      console.log('✅ Recreated Connection indexes');
    } catch (e) {
      // Indexes will be created automatically when first document is saved
      console.log('ℹ️  Indexes will be created on first save');
    }
    
    console.log('✅ Database cleared');

    // Create Job Seeker Users
    // Note: Don't manually hash password - User model pre-save hook will handle it
    console.log('👤 Creating job seeker users...');
    const jobSeeker1 = new User({
      email: 'john.doe@example.com',
      password: 'password123', // User model will hash this automatically
      role: 'job_seeker'
    });
    await jobSeeker1.save();

    const jobSeeker2 = new User({
      email: 'jane.smith@example.com',
      password: 'password123', // User model will hash this automatically
      role: 'job_seeker'
    });
    await jobSeeker2.save();

    const jobSeeker3 = new User({
      email: 'mike.johnson@example.com',
      password: 'password123', // User model will hash this automatically
      role: 'job_seeker'
    });
    await jobSeeker3.save();

    // Create Employer Users
    console.log('🏢 Creating employer users...');
    const employer1 = new User({
      email: 'hr@techcorp.com',
      password: 'password123', // User model will hash this automatically
      role: 'employer'
    });
    await employer1.save();

    const employer2 = new User({
      email: 'recruiter@energysolutions.com',
      password: 'password123', // User model will hash this automatically
      role: 'employer'
    });
    await employer2.save();

    const employer3 = new User({
      email: 'hiring@greenpower.com',
      password: 'password123', // User model will hash this automatically
      role: 'employer'
    });
    await employer3.save();

    // Create Job Seeker Profiles
    console.log('📝 Creating job seeker profiles...');
    const profile1 = new Profile({
      user: jobSeeker1._id,
      profileType: 'job_seeker',
      name: 'John Doe',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express.js'],
      preferences: {
        location: 'New York, NY',
        salaryRange: '$60,000 - $80,000',
        jobType: 'full-time',
        remote: true
      },
      personalityAssessment: {
        completed: true,
        data: {
          trait1: 'Analytical',
          trait2: 'Collaborative',
          trait3: 'Innovative'
        },
        culturalFitScore: 85
      },
      socialMediaProfiles: {
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe'
      }
    });
    await profile1.save();
    await User.findByIdAndUpdate(jobSeeker1._id, { profile: profile1._id });

    const profile2 = new Profile({
      user: jobSeeker2._id,
      profileType: 'job_seeker',
      name: 'Jane Smith',
      skills: ['Python', 'Django', 'PostgreSQL', 'AWS', 'Docker'],
      preferences: {
        location: 'San Francisco, CA',
        salaryRange: '$70,000 - $90,000',
        jobType: 'full-time',
        remote: false
      },
      personalityAssessment: {
        completed: true,
        data: {
          trait1: 'Detail-oriented',
          trait2: 'Leadership',
          trait3: 'Problem-solving'
        },
        culturalFitScore: 90
      },
      socialMediaProfiles: {
        linkedin: 'https://linkedin.com/in/janesmith',
        github: 'https://github.com/janesmith'
      }
    });
    await profile2.save();
    await User.findByIdAndUpdate(jobSeeker2._id, { profile: profile2._id });

    const profile3 = new Profile({
      user: jobSeeker3._id,
      profileType: 'job_seeker',
      name: 'Mike Johnson',
      skills: ['Java', 'Spring Boot', 'MySQL', 'Kubernetes', 'Microservices'],
      preferences: {
        location: 'Remote',
        salaryRange: '$80,000 - $100,000',
        jobType: 'full-time',
        remote: true
      },
      personalityAssessment: {
        completed: true,
        data: {
          trait1: 'Technical',
          trait2: 'Team Player',
          trait3: 'Adaptive'
        },
        culturalFitScore: 88
      }
    });
    await profile3.save();
    await User.findByIdAndUpdate(jobSeeker3._id, { profile: profile3._id });

    // Create Employer Profiles
    console.log('🏢 Creating employer profiles...');
    const employerProfile1 = new Profile({
      user: employer1._id,
      profileType: 'employer',
      companyName: 'TechCorp Solutions',
      companyDescription: 'Leading technology solutions provider specializing in energy management systems and renewable energy technologies.',
      companyCulture: 'We foster a collaborative, innovative environment where creativity and technical excellence thrive. Our team values work-life balance and continuous learning.',
      companyValues: ['Innovation', 'Sustainability', 'Teamwork', 'Excellence', 'Integrity'],
      jobPreferences: {
        requiredSkills: ['JavaScript', 'React', 'Node.js'],
        salaryRange: '$65,000 - $85,000',
        experienceLevel: 'mid-level'
      }
    });
    await employerProfile1.save();
    await User.findByIdAndUpdate(employer1._id, { profile: employerProfile1._id });

    const employerProfile2 = new Profile({
      user: employer2._id,
      profileType: 'employer',
      companyName: 'Energy Solutions Inc.',
      companyDescription: 'A growing startup focused on developing smart grid technologies and energy storage solutions for a sustainable future.',
      companyCulture: 'Fast-paced, mission-driven culture with emphasis on innovation and rapid growth. We encourage experimentation and bold ideas.',
      companyValues: ['Innovation', 'Sustainability', 'Growth', 'Impact'],
      jobPreferences: {
        requiredSkills: ['Python', 'Django', 'PostgreSQL', 'AWS'],
        salaryRange: '$75,000 - $95,000',
        experienceLevel: 'mid-level'
      }
    });
    await employerProfile2.save();
    await User.findByIdAndUpdate(employer2._id, { profile: employerProfile2._id });

    const employerProfile3 = new Profile({
      user: employer3._id,
      profileType: 'employer',
      companyName: 'GreenPower Utilities',
      companyDescription: 'Established utility company transitioning to renewable energy sources, offering stable career opportunities in the energy sector.',
      companyCulture: 'Stable, supportive environment with strong focus on professional development. We value experience and long-term commitment.',
      companyValues: ['Stability', 'Professional Growth', 'Sustainability', 'Community'],
      jobPreferences: {
        requiredSkills: ['Java', 'Spring Boot', 'MySQL'],
        salaryRange: '$70,000 - $90,000',
        experienceLevel: 'mid-senior'
      }
    });
    await employerProfile3.save();
    await User.findByIdAndUpdate(employer3._id, { profile: employerProfile3._id });

    // Create Job Postings
    console.log('💼 Creating job postings...');
    const job1 = new Job({
      title: 'Senior Full Stack Developer',
      description: 'We are seeking an experienced Full Stack Developer to join our dynamic team. You will be responsible for developing and maintaining web applications using React and Node.js. The ideal candidate has strong problem-solving skills and experience with modern JavaScript frameworks.',
      company: employerProfile1._id,
      skillsRequired: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express.js'],
      salaryRange: '$70,000 - $90,000',
      location: 'New York, NY',
      jobType: 'full-time',
      remote: true,
      isActive: true
    });
    await job1.save();

    const job2 = new Job({
      title: 'Backend Developer - Python/Django',
      description: 'Join our backend team to build scalable APIs and services using Python and Django. You will work on exciting projects involving smart grid technologies and energy management systems. Experience with PostgreSQL and AWS is highly valued.',
      company: employerProfile2._id,
      skillsRequired: ['Python', 'Django', 'PostgreSQL', 'AWS'],
      salaryRange: '$75,000 - $95,000',
      location: 'San Francisco, CA',
      jobType: 'full-time',
      remote: false,
      isActive: true
    });
    await job2.save();

    const job3 = new Job({
      title: 'Java Developer - Microservices',
      description: 'We are looking for a skilled Java Developer to work on our microservices architecture. You will design and implement RESTful APIs using Spring Boot and work with MySQL databases. Knowledge of Kubernetes is a plus.',
      company: employerProfile3._id,
      skillsRequired: ['Java', 'Spring Boot', 'MySQL', 'Microservices'],
      salaryRange: '$80,000 - $100,000',
      location: 'Remote',
      jobType: 'full-time',
      remote: true,
      isActive: true
    });
    await job3.save();

    const job4 = new Job({
      title: 'React Developer - Energy Management',
      description: 'Seeking a React Developer to build user interfaces for our energy management platform. You will work closely with our design team to create intuitive and responsive web applications. Experience with state management and modern React patterns required.',
      company: employerProfile1._id,
      skillsRequired: ['JavaScript', 'React', 'Redux', 'TypeScript'],
      salaryRange: '$65,000 - $85,000',
      location: 'Remote',
      jobType: 'full-time',
      remote: true,
      isActive: true
    });
    await job4.save();

    const job5 = new Job({
      title: 'DevOps Engineer',
      description: 'We need a DevOps Engineer to help us scale our infrastructure and improve our deployment processes. You will work with AWS, Docker, and Kubernetes to ensure reliable and efficient deployments.',
      company: employerProfile2._id,
      skillsRequired: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Python'],
      salaryRange: '$85,000 - $105,000',
      location: 'San Francisco, CA',
      jobType: 'full-time',
      remote: true,
      isActive: true
    });
    await job5.save();

    // Create some job applications
    console.log('📋 Creating job applications...');
    job1.applications.push({
      applicant: profile1._id,
      status: 'pending',
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    });
    await job1.save();

    job2.applications.push({
      applicant: profile2._id,
      status: 'reviewed',
      appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
    });
    await job2.save();

    job3.applications.push({
      applicant: profile3._id,
      status: 'pending',
      appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
    });
    await job3.save();

    // Create Connections
    console.log('🔗 Creating connections...');
    const connection1 = new Connection({
      user1: profile1._id,
      user2: profile2._id,
      requestedBy: profile1._id,
      status: 'accepted'
    });
    await connection1.save();

    const connection2 = new Connection({
      user1: profile1._id,
      user2: employerProfile1._id,
      requestedBy: profile1._id,
      status: 'accepted'
    });
    await connection2.save();

    const connection3 = new Connection({
      user1: profile2._id,
      user2: employerProfile2._id,
      requestedBy: profile2._id,
      status: 'pending'
    });
    await connection3.save();

    // Create Messages
    console.log('💬 Creating messages...');
    const message1 = new Message({
      sender: profile1._id,
      recipient: profile2._id,
      message: 'Hi Jane! I saw your profile and noticed you have great experience with Python and Django. Would love to connect!',
      read: true,
      readAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    });
    await message1.save();

    const message2 = new Message({
      sender: profile2._id,
      recipient: profile1._id,
      message: 'Hi John! Thanks for connecting. I\'d be happy to share experiences and learn from each other.',
      read: true,
      readAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    });
    await message2.save();

    const message3 = new Message({
      sender: profile1._id,
      recipient: employerProfile1._id,
      message: 'Hello! I recently applied for the Senior Full Stack Developer position and would love to learn more about the role and your company culture.',
      read: false
    });
    await message3.save();

    const message4 = new Message({
      sender: employerProfile1._id,
      recipient: profile1._id,
      message: 'Hi John! Thank you for your interest. We\'re reviewing applications and will get back to you soon. Your background looks great!',
      read: false
    });
    await message4.save();

    const message5 = new Message({
      sender: profile2._id,
      recipient: employerProfile2._id,
      message: 'Good morning! I applied for the Backend Developer position and wanted to introduce myself.',
      read: true,
      readAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    });
    await message5.save();

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Accounts Created:');
    console.log('\n👤 Job Seekers:');
    console.log('  - Email: john.doe@example.com / Password: password123');
    console.log('  - Email: jane.smith@example.com / Password: password123');
    console.log('  - Email: mike.johnson@example.com / Password: password123');
    console.log('\n🏢 Employers:');
    console.log('  - Email: hr@techcorp.com / Password: password123');
    console.log('  - Email: recruiter@energysolutions.com / Password: password123');
    console.log('  - Email: hiring@greenpower.com / Password: password123');
    console.log('\n💼 Created:');
    console.log(`  - ${await Job.countDocuments()} job postings`);
    console.log(`  - ${await Connection.countDocuments()} connections`);
    console.log(`  - ${await Message.countDocuments()} messages`);
    console.log('\n🚀 You can now login and test the application!');

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Run seed
seedDatabase();


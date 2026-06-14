import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User';
import { Scholarship } from './models/Scholarship';
import { Internship } from './models/Internship';

dotenv.config();

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/univault';
    console.log(`🔌 Connecting to MongoDB for seeding at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('✅ Connection established');

    // 1. Clean existing collections
    console.log('🧹 Purging existing collections...');
    await User.deleteMany({});
    await Scholarship.deleteMany({});
    await Internship.deleteMany({});
    console.log('🧹 Purged all users, scholarships, and internships successfully');

    // 2. Insert dummy student User
    console.log('👤 Seeding mock student profile...');
    const dummyUser = await User.create({
      firebaseUid: 'user-rishabh-1234',
      name: 'Rishabh Patel',
      userId: 'rishabh.patel@university.edu',
      profileCompleted: true,
      academicCGPA: 8.5,
      familyIncomeLimit: '< 8.0 LPA',
      reservationCategory: 'OBC',
      homeStateAffiliation: 'Delhi',
      monthlyBudgetLimit: 20000,
    });
    console.log(`👤 Dummy student user saved. ID: ${dummyUser._id}`);

    // 3. Insert 3 sample scholarships
    console.log('🎓 Seeding mock scholarships...');
    const scholarshipsData = [
      {
        title: 'NSP Central Sector Scheme of Scholarship',
        provider: 'Ministry of Education, Govt of India',
        amount: 50000,
        deadline: new Date('2026-08-30'),
        criteria: {
          minCgpa: 8.0,
          maxIncome: 8.0, // max income allowed is 8 LPA
          allowedCategories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
          genderSpecific: 'All',
        },
        applicationLink: 'https://scholarships.gov.in',
      },
      {
        title: 'Reliance Foundation Undergraduate Scholarships',
        provider: 'Reliance Foundation',
        amount: 100000,
        deadline: new Date('2026-07-15'),
        criteria: {
          minCgpa: 7.5,
          maxIncome: 6.0,
          allowedCategories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
          genderSpecific: 'All',
        },
        applicationLink: 'https://www.reliancefoundation.org',
      },
      {
        title: 'Pragati Scholarship Scheme for Girls',
        provider: 'AICTE',
        amount: 50000,
        deadline: new Date('2026-10-15'),
        criteria: {
          minCgpa: 6.0,
          maxIncome: 8.0,
          allowedCategories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
          genderSpecific: 'Female',
        },
        applicationLink: 'https://www.aicte-india.org',
      },
    ];

    await Scholarship.insertMany(scholarshipsData);
    console.log('✅ 3 Sample scholarships successfully seeded');

    // 4. Insert 2 sample internships referencing the user
    console.log('💼 Seeding mock internship tracks...');
    const internshipsData = [
      {
        userId: dummyUser._id,
        companyName: 'Google',
        roleTitle: 'STEP Intern 2026',
        status: 'Applied',
        deadline: new Date('2026-06-25'),
        notes: 'Submitted resume and transcript. Awaiting OA invitations.',
      },
      {
        userId: dummyUser._id,
        companyName: 'Microsoft',
        roleTitle: 'Explore Intern 2026',
        status: 'Interviewing',
        deadline: new Date('2026-06-20'),
        notes: 'Behavioral screening done. 2 technical rounds scheduled on June 18.',
      },
    ];

    await Internship.insertMany(internshipsData);
    console.log('✅ 2 Sample internships successfully seeded');

    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error: any) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();

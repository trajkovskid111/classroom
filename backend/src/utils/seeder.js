const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/database');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Classroom = require('../models/Classroom');

// Sample data
const users = [
  {
    email: 'professor@example.com',
    password: 'password123', // Will be hashed
    firstName: 'John',
    lastName: 'Doe',
    role: 'professor'
  },
  {
    email: 'student@example.com',
    password: 'password123',
    firstName: 'Jane',
    lastName: 'Smith',
    role: 'student'
  }
];

const classrooms = [
  {
    name: 'Introduction to Computer Science',
    description: 'Learn the fundamentals of programming',
    // owner: will be set to professor ID
  }
];

/**
 * Import data into database
 */
const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Classroom.deleteMany({});
    console.log('✅ Data cleared');

    // Create users using Mongoose models (triggers password hashing)
    const createdUsers = await Promise.all(
      users.map(user => User.create(user))
    );
    console.log(`✅ ${createdUsers.length} users created`);

    // Create classrooms using Mongoose models
    const createdClassrooms = await Promise.all(
      classrooms.map(classroom => Classroom.create({
        ...classroom,
        owner: createdUsers.find(u => u.role === 'professor')._id
      }))
    );
    console.log(`✅ ${createdClassrooms.length} classrooms created`);

    console.log('✅ Data imported successfully');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Error importing data: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Delete all data from database
 */
const deleteData = async () => {
  try {
    await connectDB();

    // Delete all data using Mongoose models
    await User.deleteMany({});
    await Classroom.deleteMany({});
    console.log('✅ Data deleted successfully');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Error deleting data: ${error.message}`);
    process.exit(1);
  }
};

// Run based on command line argument
if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Usage:');
  console.log('  npm run seed:import  - Import sample data');
  console.log('  npm run seed:delete  - Delete all data');
  process.exit(1);
}
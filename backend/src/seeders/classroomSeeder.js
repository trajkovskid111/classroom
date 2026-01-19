const Classroom = require('../models/Classroom');
const User = require('../models/User');
const connectDB = require('../config/database');

const sampleClassrooms = [
  {
    name: 'Introduction to Computer Science',
    section: 'CS101-A',
    subject: 'Computer Science',
    room: 'Room 301',
    description: 'Learn the fundamentals of programming and computational thinking',
    coverColor: '#1976d2'
  },
  {
    name: 'Web Development',
    section: 'WEB201-B',
    subject: 'Web Technologies',
    room: 'Lab 405',
    description: 'Build modern web applications using React, Node.js, and MongoDB',
    coverColor: '#388e3c'
  },
  {
    name: 'Data Structures and Algorithms',
    section: 'CS202-A',
    subject: 'Computer Science',
    room: 'Room 302',
    description: 'Master essential data structures and algorithmic problem solving',
    coverColor: '#f57c00'
  },
  {
    name: 'Database Systems',
    section: 'DB301-C',
    subject: 'Databases',
    room: 'Lab 410',
    description: 'Design and implement relational and NoSQL databases',
    coverColor: '#d32f2f'
  }
];

const seedClassrooms = async () => {
  try {
    // Connect to database
    await connectDB();
    // Clear existing classrooms
    await Classroom.deleteMany({});
    console.log('Cleared existing classrooms');

    // Get a professor user (or create one)
    let professor = await User.findOne({ role: 'professor' });
    
    if (!professor) {
      professor = await User.create({
        email: 'professor@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Professor',
        role: 'professor'
      });
      console.log('Created sample professor');
    }

    // Get some students (or create them)
    let students = await User.find({ role: 'student' }).limit(5);
    
    if (students.length === 0) {
      const studentData = [
        { email: 'student1@example.com', firstName: 'Alice', lastName: 'Student' },
        { email: 'student2@example.com', firstName: 'Bob', lastName: 'Student' },
        { email: 'student3@example.com', firstName: 'Charlie', lastName: 'Student' },
        { email: 'student4@example.com', firstName: 'Diana', lastName: 'Student' },
        { email: 'student5@example.com', firstName: 'Eve', lastName: 'Student' }
      ];

      students = await Promise.all(
        studentData.map(data => 
          User.create({
            ...data,
            password: 'password123',
            role: 'student'
          })
        )
      );
      console.log('Created sample students');
    }

    // Create classrooms
    const classrooms = await Promise.all(
      sampleClassrooms.map(classroomData => 
        Classroom.create({
          ...classroomData,
          owner: professor._id,
          students: students.slice(0, 3).map(s => s._id) // Enroll first 3 students
        })
      )
    );

    console.log(`✅ Seeded ${classrooms.length} classrooms`);
    
    classrooms.forEach(classroom => {
      console.log(`   - ${classroom.fullName} (Invite: ${classroom.inviteCode})`);
    });

    return classrooms;
  } catch (error) {
    console.error('❌ Error seeding classrooms:', error);
    throw error;
  }
};

module.exports = seedClassrooms;
const fs = require('fs');
const path = require('path');

const createUploadDirectories = () => {
  const baseDir = path.join(__dirname, '../../uploads');

  const directories = [
    'uploads',
    'uploads/classrooms',
    'uploads/temp'
  ];

  directories.forEach(dir => {
    const fullPath = path.join(__dirname, '../..', dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`Created directory: ${dir}`);
    }
  });

  // Create .gitkeep files
  const gitkeepDirs = [
    'uploads/classrooms',
    'uploads/temp'
  ];

  gitkeepDirs.forEach(dir => {
    const gitkeepPath = path.join(__dirname, '../..', dir, '.gitkeep');
    if (!fs.existsSync(gitkeepPath)) {
      fs.writeFileSync(gitkeepPath, '');
      console.log(`Created .gitkeep in: ${dir}`);
    }
  });

  console.log('Upload directories created successfully!');
};

// Run if called directly
if (require.main === module) {
  createUploadDirectories();
}

module.exports = createUploadDirectories;
const fs = require('fs').promises;
const path = require('path');
const File = require('../models/File');

class FileOrganization {
  constructor() {
    this.baseUploadPath = path.join(__dirname, '../../uploads');
  }

  /**
   * Get organized path for file based on context
   */
  getFilePath(contextType, classroomId, contextId, filename) {
    const paths = {
      assignment: path.join(
        this.baseUploadPath,
        'classrooms',
        classroomId.toString(),
        'assignments',
        contextId.toString(),
        filename
      ),
      submission: path.join(
        this.baseUploadPath,
        'classrooms',
        classroomId.toString(),
        'submissions',
        contextId.toString(),
        filename
      ),
      temp: path.join(this.baseUploadPath, 'temp', filename)
    };

    return paths[contextType] || paths.temp;
  }

  /**
   * Create directory structure for classroom
   */
  async createClassroomDirectories(classroomId) {
    const classroomPath = path.join(this.baseUploadPath, 'classrooms', classroomId.toString());
    const assignmentsPath = path.join(classroomPath, 'assignments');
    const submissionsPath = path.join(classroomPath, 'submissions');

    await fs.mkdir(classroomPath, { recursive: true });
    await fs.mkdir(assignmentsPath, { recursive: true });
    await fs.mkdir(submissionsPath, { recursive: true });

    return {
      classroom: classroomPath,
      assignments: assignmentsPath,
      submissions: submissionsPath
    };
  }

  /**
   * Create directory for assignment
   */
  async createAssignmentDirectory(classroomId, assignmentId) {
    const assignmentPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString(),
      'assignments',
      assignmentId.toString()
    );

    await fs.mkdir(assignmentPath, { recursive: true });
    return assignmentPath;
  }

  /**
   * Create directory for submission
   */
  async createSubmissionDirectory(classroomId, submissionId) {
    const submissionPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString(),
      'submissions',
      submissionId.toString()
    );

    await fs.mkdir(submissionPath, { recursive: true });
    return submissionPath;
  }

  /**
   * Delete classroom directory and all files
   */
  async deleteClassroomFiles(classroomId) {
    const classroomPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString()
    );

    try {
      await fs.rm(classroomPath, { recursive: true, force: true });
      console.log(`Deleted classroom files: ${classroomId}`);
    } catch (error) {
      console.error(`Error deleting classroom files: ${error.message}`);
      throw error;
    }

    // Delete from database
    await File.deleteMany({
      $or: [
        { contextType: 'assignment', classroom: classroomId },
        { contextType: 'submission', classroom: classroomId }
      ]
    });
  }

  /**
   * Delete assignment directory and files
   */
  async deleteAssignmentFiles(classroomId, assignmentId) {
    const assignmentPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString(),
      'assignments',
      assignmentId.toString()
    );

    try {
      await fs.rm(assignmentPath, { recursive: true, force: true });
      console.log(`Deleted assignment files: ${assignmentId}`);
    } catch (error) {
      console.error(`Error deleting assignment files: ${error.message}`);
    }

    // Delete from database
    await File.deleteMany({
      contextType: 'assignment',
      contextId: assignmentId
    });
  }

  /**
   * Delete submission directory and files
   */
  async deleteSubmissionFiles(classroomId, submissionId) {
    const submissionPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString(),
      'submissions',
      submissionId.toString()
    );

    try {
      await fs.rm(submissionPath, { recursive: true, force: true });
      console.log(`Deleted submission files: ${submissionId}`);
    } catch (error) {
      console.error(`Error deleting submission files: ${error.message}`);
    }

    // Delete from database
    await File.deleteMany({
      contextType: 'submission',
      contextId: submissionId
    });
  }

  /**
   * Get directory size
   */
  async getDirectorySize(directoryPath) {
    let size = 0;

    try {
      const files = await fs.readdir(directoryPath);

      for (const file of files) {
        const filePath = path.join(directoryPath, file);
        const stats = await fs.stat(filePath);

        if (stats.isDirectory()) {
          size += await this.getDirectorySize(filePath);
        } else {
          size += stats.size;
        }
      }
    } catch (error) {
      console.error(`Error calculating directory size: ${error.message}`);
    }

    return size;
  }

  /**
   * Get classroom storage usage
   */
  async getClassroomStorageUsage(classroomId) {
    const classroomPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString()
    );

    const totalSize = await this.getDirectorySize(classroomPath);

    // Get breakdown by type
    const assignmentsPath = path.join(classroomPath, 'assignments');
    const submissionsPath = path.join(classroomPath, 'submissions');

    const assignmentsSize = await this.getDirectorySize(assignmentsPath);
    const submissionsSize = await this.getDirectorySize(submissionsPath);

    return {
      total: totalSize,
      assignments: assignmentsSize,
      submissions: submissionsSize,
      totalMB: (totalSize / (1024 * 1024)).toFixed(2),
      assignmentsMB: (assignmentsSize / (1024 * 1024)).toFixed(2),
      submissionsMB: (submissionsSize / (1024 * 1024)).toFixed(2)
    };
  }

  /**
   * Clean up temp files older than specified days
   */
  async cleanupTempFiles(daysOld = 1) {
    const tempPath = path.join(this.baseUploadPath, 'temp');
    const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000);

    try {
      const files = await fs.readdir(tempPath);

      for (const file of files) {
        const filePath = path.join(tempPath, file);
        const stats = await fs.stat(filePath);

        if (stats.mtimeMs < cutoffDate) {
          await fs.unlink(filePath);
          console.log(`Deleted temp file: ${file}`);
        }
      }
    } catch (error) {
      console.error(`Error cleaning temp files: ${error.message}`);
    }
  }

  /**
   * Find and clean orphaned files (files in filesystem but not in database)
   */
  async findOrphanedFiles(classroomId) {
    const classroomPath = path.join(
      this.baseUploadPath,
      'classrooms',
      classroomId.toString()
    );

    const orphanedFiles = [];

    const scanDirectory = async (dirPath) => {
      try {
        const items = await fs.readdir(dirPath);

        for (const item of items) {
          const itemPath = path.join(dirPath, item);
          const stats = await fs.stat(itemPath);

          if (stats.isDirectory()) {
            await scanDirectory(itemPath);
          } else {
            // Check if file exists in database
            const fileInDb = await File.findOne({ path: itemPath });
            if (!fileInDb) {
              orphanedFiles.push({
                path: itemPath,
                size: stats.size,
                modified: stats.mtime
              });
            }
          }
        }
      } catch (error) {
        console.error(`Error scanning directory ${dirPath}: ${error.message}`);
      }
    };

    await scanDirectory(classroomPath);
    return orphanedFiles;
  }

  /**
   * Clean orphaned files
   */
  async cleanOrphanedFiles(classroomId) {
    const orphanedFiles = await this.findOrphanedFiles(classroomId);
    let deletedCount = 0;
    let freedSpace = 0;

    for (const file of orphanedFiles) {
      try {
        await fs.unlink(file.path);
        deletedCount++;
        freedSpace += file.size;
        console.log(`Deleted orphaned file: ${file.path}`);
      } catch (error) {
        console.error(`Error deleting orphaned file ${file.path}: ${error.message}`);
      }
    }

    return {
      deletedCount,
      freedSpaceMB: (freedSpace / (1024 * 1024)).toFixed(2)
    };
  }

  /**
   * Archive old submission files
   */
  async archiveOldSubmissions(classroomId, daysOld = 180) {
    try {
      const Submission = require('../models/Submission');
      const archiver = require('archiver');
      const cutoffDate = new Date(Date.now() - (daysOld * 24 * 60 * 60 * 1000));

      // Find old submissions
      const oldSubmissions = await Submission.find({
        classroom: classroomId,
        submittedAt: { $lt: cutoffDate }
      });

      if (oldSubmissions.length === 0) {
        return { message: 'No old submissions to archive', count: 0 };
      }

      // Create archive directory
      const archivePath = path.join(
        this.baseUploadPath,
        'archives',
        classroomId.toString()
      );
      await fs.mkdir(archivePath, { recursive: true });

      const archiveFilePath = path.join(
        archivePath,
        `submissions-${Date.now()}.zip`
      );

      const output = require('fs').createWriteStream(archiveFilePath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      return new Promise((resolve, reject) => {
        output.on('close', () => {
          resolve({
            message: 'Submissions archived successfully',
            count: oldSubmissions.length,
            archivePath: archiveFilePath,
            size: archive.pointer()
          });
        });

        archive.on('error', (err) => reject(err));

        archive.pipe(output);

        // Add files to archive
        for (const submission of oldSubmissions) {
          const submissionPath = path.join(
            this.baseUploadPath,
            'classrooms',
            classroomId.toString(),
            'submissions',
            submission._id.toString()
          );

          archive.directory(submissionPath, submission._id.toString());
        }

        archive.finalize();
      });
    } catch (error) {
      // If Submission model doesn't exist yet, return appropriate message
      if (error.code === 'MODULE_NOT_FOUND') {
        return { message: 'Submission model not implemented yet', count: 0 };
      }
      throw error;
    }
  }
}

module.exports = new FileOrganization();
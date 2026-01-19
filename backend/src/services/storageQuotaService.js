const fileOrganization = require('../utils/fileOrganization');
const { BadRequestError } = require('../utils/customErrors');

class StorageQuotaService {
  constructor() {
    // Default quotas (in MB)
    this.quotas = {
      classroom: parseInt(process.env.CLASSROOM_STORAGE_QUOTA_MB) || 500,
      assignment: parseInt(process.env.ASSIGNMENT_STORAGE_QUOTA_MB) || 50,
      submission: parseInt(process.env.SUBMISSION_STORAGE_QUOTA_MB) || 20,
      perFile: parseInt(process.env.MAX_FILE_SIZE_MB) || 10
    };
  }

  /**
   * Check if classroom has exceeded quota
   */
  async checkClassroomQuota(classroomId) {
    const usage = await fileOrganization.getClassroomStorageUsage(classroomId);
    const quotaMB = this.quotas.classroom;
    const usageMB = parseFloat(usage.totalMB);

    return {
      used: usageMB,
      quota: quotaMB,
      remaining: quotaMB - usageMB,
      percentUsed: ((usageMB / quotaMB) * 100).toFixed(2),
      exceeded: usageMB > quotaMB
    };
  }

  /**
   * Check if file upload would exceed quota
   */
  async canUploadFile(classroomId, fileSize) {
    const quotaInfo = await this.checkClassroomQuota(classroomId);
    const fileSizeMB = fileSize / (1024 * 1024);

    if (quotaInfo.exceeded) {
      throw new BadRequestError('Classroom storage quota exceeded');
    }

    if (quotaInfo.remaining < fileSizeMB) {
      throw new BadRequestError(
        `Not enough storage space. Need ${fileSizeMB.toFixed(2)}MB, have ${quotaInfo.remaining.toFixed(2)}MB`
      );
    }

    return true;
  }

  /**
   * Get quota information for all classrooms (admin)
   */
  async getAllClassroomsQuota() {
    const Classroom = require('../models/Classroom');
    const classrooms = await Classroom.find().select('_id name');

    const quotaInfo = [];

    for (const classroom of classrooms) {
      const usage = await fileOrganization.getClassroomStorageUsage(classroom._id);
      const quota = this.quotas.classroom;
      const usageMB = parseFloat(usage.totalMB);

      quotaInfo.push({
        classroomId: classroom._id,
        classroomName: classroom.name,
        used: usageMB,
        quota,
        remaining: quota - usageMB,
        percentUsed: ((usageMB / quota) * 100).toFixed(2)
      });
    }

    return quotaInfo;
  }
}

module.exports = new StorageQuotaService();
const fileOrganization = require('../utils/fileOrganization');
const storageQuotaService = require('../services/storageQuotaService');
const asyncHandler = require('../middleware/asyncHandler');
const { SuccessResponse } = require('../utils/responseFormatter');

/**
 * Get classroom storage usage
 */
exports.getClassroomStorage = asyncHandler(async (req, res) => {
  const usage = await fileOrganization.getClassroomStorageUsage(req.params.id);
  const quota = await storageQuotaService.checkClassroomQuota(req.params.id);

  new SuccessResponse('Storage information retrieved', { usage, quota }).send(res);
});

/**
 * Find orphaned files
 */
exports.findOrphanedFiles = asyncHandler(async (req, res) => {
  const orphanedFiles = await fileOrganization.findOrphanedFiles(req.params.id);

  new SuccessResponse('Orphaned files found', {
    count: orphanedFiles.length,
    files: orphanedFiles
  }).send(res);
});

/**
 * Clean orphaned files
 */
exports.cleanOrphanedFiles = asyncHandler(async (req, res) => {
  const result = await fileOrganization.cleanOrphanedFiles(req.params.id);

  new SuccessResponse('Orphaned files cleaned', result).send(res);
});

/**
 * Archive old submissions
 */
exports.archiveOldSubmissions = asyncHandler(async (req, res) => {
  const { daysOld = 180 } = req.query;
  const result = await fileOrganization.archiveOldSubmissions(
    req.params.id,
    parseInt(daysOld)
  );

  new SuccessResponse('Submissions archived', result).send(res);
});

/**
 * Clean temp files
 */
exports.cleanTempFiles = asyncHandler(async (req, res) => {
  const { daysOld = 1 } = req.query;
  await fileOrganization.cleanupTempFiles(parseInt(daysOld));

  new SuccessResponse('Temp files cleaned successfully').send(res);
});
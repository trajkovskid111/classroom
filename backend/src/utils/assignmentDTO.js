/**
 * Data Transfer Object for Assignment
 */
class AssignmentDTO {
  /**
   * Format assignment for professor view
   */
  static toProfessorView(assignment) {
    return {
      id: assignment._id,
      title: assignment.title,
      description: assignment.description,
      instructions: assignment.instructions,
      classroom: assignment.classroom,
      topic: assignment.topic,
      module: assignment.module,
      dueDate: assignment.dueDate,
      points: assignment.points,
      status: assignment.status,
      attachments: assignment.attachments,
      settings: assignment.settings,
      publishedAt: assignment.publishedAt,
      closedAt: assignment.closedAt,
      createdBy: assignment.createdBy,
      isOverdue: assignment.isOverdue,
      isUpcoming: assignment.isUpcoming,
      timeRemaining: assignment.timeRemaining,
      submissionCount: assignment.submissionCount || 0,
      gradedCount: assignment.gradedCount || 0,
      pendingCount: assignment.pendingCount || 0,
      createdAt: assignment.createdAt,
      updatedAt: assignment.updatedAt
    };
  }

  /**
   * Format assignment for student view
   */
  static toStudentView(assignment, submissionStatus = null) {
    return {
      id: assignment._id,
      title: assignment.title,
      description: assignment.description,
      instructions: assignment.instructions,
      classroom: assignment.classroom,
      topic: assignment.topic,
      module: assignment.module,
      dueDate: assignment.dueDate,
      points: assignment.points,
      attachments: assignment.attachments,
      isOverdue: assignment.isOverdue,
      isUpcoming: assignment.isUpcoming,
      timeRemaining: assignment.timeRemaining,
      canSubmit: assignment.canSubmit(),
      allowLateSubmissions: assignment.settings.allowLateSubmissions,
      allowResubmissions: assignment.settings.allowResubmissions,
      maxSubmissions: assignment.settings.maxSubmissions,
      submissionStatus: submissionStatus,
      createdAt: assignment.createdAt
    };
  }

  /**
   * Format assignment list item
   */
  static toListItem(assignment) {
    return {
      id: assignment._id,
      title: assignment.title,
      topic: assignment.topic,
      dueDate: assignment.dueDate,
      points: assignment.points,
      status: assignment.status,
      isOverdue: assignment.isOverdue,
      isUpcoming: assignment.isUpcoming,
      createdAt: assignment.createdAt
    };
  }

  /**
   * Format multiple assignments
   */
  static formatList(assignments, role = 'student', submissionStatusMap = {}) {
    if (role === 'professor') {
      return assignments.map(a => this.toProfessorView(a));
    }
    return assignments.map(a =>
      this.toStudentView(a, submissionStatusMap[a._id])
    );
  }
}

module.exports = AssignmentDTO;
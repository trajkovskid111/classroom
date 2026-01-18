import React from 'react';

const ProfessorDashboard = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Professor Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">My Classrooms</h2>
          <p className="text-4xl font-bold text-blue-600">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Assignments</h2>
          <p className="text-4xl font-bold text-blue-600">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Submissions</h2>
          <p className="text-4xl font-bold text-blue-600">0</p>
        </div>
      </div>
    </div>
  );
};

export default ProfessorDashboard;
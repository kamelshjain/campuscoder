'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import StudentImport from '@/components/StudentImport';
import AssignmentStatistics from '@/components/AssignmentStatistics';
import StudentRoster from '@/components/StudentRoster';

function InstructorDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAssignments: 0,
    totalSubmissions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch students count
      const studentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const students = studentsResponse.ok ? await studentsResponse.json() : [];

      // Fetch assignments
      const assignmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/assignments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const assignments = assignmentsResponse.ok ? await assignmentsResponse.json() : [];

      setStats({
        totalStudents: students.length,
        totalAssignments: assignments.length,
        totalSubmissions: 0 // Could be calculated from submissions endpoint
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'assignments', label: 'Assignment Management', icon: '📝' },
    { id: 'students', label: 'Student Roster', icon: '👥' },
    { id: 'import', label: 'Import Students', icon: '📤' },
    { id: 'plagiarism', label: 'Plagiarism Detection', icon: '🔍' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage students, assignments, and course activities</p>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Main Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="text-xl">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {loading ? '...' : stats.totalStudents}
                    </p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Assignments</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {loading ? '...' : stats.totalAssignments}
                    </p>
                  </div>
                  <div className="text-4xl">📝</div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Features</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">5</p>
                  </div>
                  <div className="text-4xl">⚡</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => router.push('/instructor/assignments')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="text-2xl mb-2">📝</div>
                  <h3 className="font-semibold text-gray-900">Create Assignment</h3>
                  <p className="text-sm text-gray-600 mt-1">Add a new coding assignment</p>
                </button>

                <button
                  onClick={() => setActiveTab('import')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="text-2xl mb-2">📤</div>
                  <h3 className="font-semibold text-gray-900">Import Students</h3>
                  <p className="text-sm text-gray-600 mt-1">Upload Excel roster</p>
                </button>

                <button
                  onClick={() => router.push('/instructor/plagiarism')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="text-2xl mb-2">🔍</div>
                  <h3 className="font-semibold text-gray-900">Check Plagiarism</h3>
                  <p className="text-sm text-gray-600 mt-1">Analyze code similarity</p>
                </button>

                <button
                  onClick={() => setActiveTab('students')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="text-2xl mb-2">👥</div>
                  <h3 className="font-semibold text-gray-900">View Students</h3>
                  <p className="text-sm text-gray-600 mt-1">Manage student roster</p>
                </button>
              </div>
            </div>

            {/* Assignment Statistics */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Assignment Statistics</h2>
              <AssignmentStatistics />
            </div>
          </div>
        )}

        {/* Assignment Management Tab */}
        {activeTab === 'assignments' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Assignment Management</h2>
              <button
                onClick={() => router.push('/instructor/assignments')}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Go to Full Assignment Manager
              </button>
            </div>
            <AssignmentStatistics detailed={true} />
          </div>
        )}

        {/* Student Roster Tab */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Roster</h2>
            <StudentRoster />
          </div>
        )}

        {/* Import Students Tab */}
        {activeTab === 'import' && (
          <div>
            <StudentImport />
          </div>
        )}

        {/* Plagiarism Detection Tab */}
        {activeTab === 'plagiarism' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Plagiarism Detection</h2>
              <button
                onClick={() => router.push('/instructor/plagiarism')}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Go to Full Plagiarism Detector
              </button>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-2">Plagiarism Detection</h3>
              <p className="text-blue-800 mb-4">
                Analyze student submissions for code similarity using JPlag. This helps identify potential academic integrity violations.
              </p>
              <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                <li>Compare all submissions for a specific assignment</li>
                <li>View similarity percentages between student pairs</li>
                <li>Color-coded results for easy identification</li>
                <li>Export results for further review</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InstructorDashboard() {
  return (
    <ProtectedRoute requiredRole={["instructor", "admin"]}>
      <InstructorDashboardPage />
    </ProtectedRoute>
  );
}

'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import QuestionBankUpload from '@/components/QuestionBankUpload';
import QuestionBankList from '@/components/QuestionBankList';
import QuestionBankForm from '@/components/QuestionBankForm';

function QuestionBankPage() {
  const [activeTab, setActiveTab] = useState('list');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    // Refresh the list but stay on upload tab to show results
    setRefreshTrigger((prev) => prev + 1);
    // Don't switch tabs - let user see the upload results
  };

  const handleEdit = (question) => {
    setSelectedQuestion(question);
    setActiveTab('form');
  };

  const handleSave = () => {
    setSelectedQuestion(null);
    setRefreshTrigger((prev) => prev + 1);
    setActiveTab('list');
  };

  const handleCancel = () => {
    setSelectedQuestion(null);
    setActiveTab('list');
  };

  const handleDelete = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleCreateNew = () => {
    setSelectedQuestion(null);
    setActiveTab('form');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Question Bank Management</h1>
          <p className="mt-2 text-gray-600">
            Upload, create, and manage questions for timed tests
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('list')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'list'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Question List
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'upload'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Upload Excel
            </button>
            <button
              onClick={handleCreateNew}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'form'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {selectedQuestion ? 'Edit Question' : 'Create Question'}
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'list' && (
            <QuestionBankList
              onEdit={handleEdit}
              onDelete={handleDelete}
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === 'upload' && (
            <QuestionBankUpload onUploadSuccess={handleUploadSuccess} />
          )}

          {activeTab === 'form' && (
            <QuestionBankForm
              question={selectedQuestion}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuestionBankPageWrapper() {
  return (
    <ProtectedRoute allowedRoles={['instructor', 'admin']}>
      <QuestionBankPage />
    </ProtectedRoute>
  );
}

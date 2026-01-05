'use client';

import { useState } from 'react';

export default function PlagiarismMatrix({ comparisons, students }) {
  const [sortBy, setSortBy] = useState('similarity'); // 'similarity' or 'students'
  const [minSimilarity, setMinSimilarity] = useState(0);

  // Filter comparisons by minimum similarity
  const filteredComparisons = comparisons.filter(
    comp => comp.similarity >= minSimilarity
  );

  // Sort comparisons
  const sortedComparisons = [...filteredComparisons].sort((a, b) => {
    if (sortBy === 'similarity') {
      return b.similarity - a.similarity;
    }
    return a.student1_email.localeCompare(b.student1_email);
  });

  // Get similarity color based on percentage
  const getSimilarityColor = (similarity) => {
    if (similarity >= 80) return 'bg-red-100 text-red-800 border-red-300';
    if (similarity >= 60) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (similarity >= 40) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  // Get similarity badge color
  const getSimilarityBadgeColor = (similarity) => {
    if (similarity >= 80) return 'bg-red-600';
    if (similarity >= 60) return 'bg-orange-600';
    if (similarity >= 40) return 'bg-yellow-600';
    return 'bg-green-600';
  };

  if (!comparisons || comparisons.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No plagiarism comparisons available
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Sort by:
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="similarity">Similarity (High to Low)</option>
            <option value="students">Student Names</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Min Similarity:
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={minSimilarity}
            onChange={(e) => setMinSimilarity(Number(e.target.value))}
            className="w-32"
          />
          <span className="text-sm font-medium text-gray-700 w-12">
            {minSimilarity}%
          </span>
        </div>

        <div className="ml-auto text-sm text-gray-600">
          Showing {filteredComparisons.length} of {comparisons.length} comparisons
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-600 rounded"></div>
          <span className="text-gray-700">High (80-100%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-600 rounded"></div>
          <span className="text-gray-700">Medium-High (60-79%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-600 rounded"></div>
          <span className="text-gray-700">Medium (40-59%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-600 rounded"></div>
          <span className="text-gray-700">Low (0-39%)</span>
        </div>
      </div>

      {/* Comparisons List */}
      {filteredComparisons.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No comparisons match the current filter
        </div>
      ) : (
        <div className="space-y-3">
          {sortedComparisons.map((comparison, index) => (
            <div
              key={index}
              className={`border-2 rounded-lg p-4 ${getSimilarityColor(comparison.similarity)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-gray-900">
                      {comparison.student1_email}
                    </span>
                    <span className="text-gray-500">↔</span>
                    <span className="font-medium text-gray-900">
                      {comparison.student2_email}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">
                    Submission IDs: {comparison.submission1_id.substring(0, 8)}... ↔ {comparison.submission2_id.substring(0, 8)}...
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full ${getSimilarityBadgeColor(comparison.similarity)} text-white font-bold text-lg`}>
                      {comparison.similarity}%
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      Similarity
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Statistics */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Summary Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-blue-600 font-medium">Total Comparisons</div>
            <div className="text-2xl font-bold text-blue-900">{comparisons.length}</div>
          </div>
          <div>
            <div className="text-red-600 font-medium">High Similarity (≥80%)</div>
            <div className="text-2xl font-bold text-red-900">
              {comparisons.filter(c => c.similarity >= 80).length}
            </div>
          </div>
          <div>
            <div className="text-orange-600 font-medium">Medium-High (60-79%)</div>
            <div className="text-2xl font-bold text-orange-900">
              {comparisons.filter(c => c.similarity >= 60 && c.similarity < 80).length}
            </div>
          </div>
          <div>
            <div className="text-gray-600 font-medium">Average Similarity</div>
            <div className="text-2xl font-bold text-gray-900">
              {Math.round(comparisons.reduce((sum, c) => sum + c.similarity, 0) / comparisons.length)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

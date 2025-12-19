import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [fullFile, setFullFile] = useState(null);
  const [refFile, setRefFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e, setFile) => {
    setFile(e.target.files[0]);
    // Reset result when files change
    setResult(null);
    setError(null);
  };

  const handleProcess = async () => {
    if (!fullFile || !refFile) {
      setError("Please select both files.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("full_list", fullFile);
    formData.append("reference_list", refFile);

    try {
      const response = await axios.post("http://localhost:8001/analyze", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("An error occurred while processing the files. Please check the backend console.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (result?.download_url) {
      window.location.href = `http://localhost:8001${result.download_url}`;
    }
  };

  return (
    <div className="min-h-screen p-8 font-sans">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-600">Data Mismatch Finder</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-400 transition-colors">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">1. Upload Full List</h2>
            <p className="text-sm text-gray-500 mb-4">The file containing NEW LEADS (or the file you want to check).</p>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => handleFileChange(e, setFullFile)}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-indigo-50 file:text-indigo-700
                hover:file:bg-indigo-100"
            />
            {fullFile && <p className="mt-2 text-sm text-green-600 font-medium">Selected: {fullFile.name}</p>}
          </div>

          <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-400 transition-colors">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">2. Upload Reference List</h2>
            <p className="text-sm text-gray-500 mb-4">The file containing EXISTING DATA (to compare against).</p>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => handleFileChange(e, setRefFile)}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-indigo-50 file:text-indigo-700
                hover:file:bg-indigo-100"
            />
            {refFile && <p className="mt-2 text-sm text-green-600 font-medium">Selected: {refFile.name}</p>}
          </div>
        </div>

        <div className="text-center mb-8">
          <button
            onClick={handleProcess}
            disabled={loading || !fullFile || !refFile}
            className={`px-8 py-3 rounded-full text-white font-semibold text-lg shadow-md transition-all
              ${loading || !fullFile || !refFile
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'}`}
          >
            {loading ? 'Processing...' : 'Find Missing Data'}
          </button>
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-green-800 mb-4 text-center">Analysis Complete!</h2>

            <div className="grid grid-cols-3 gap-4 mb-6 text-center">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-500 uppercase tracking-wide">Full List</p>
                <p className="text-2xl font-bold text-gray-800">{result.total_records_full}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-500 uppercase tracking-wide">Reference</p>
                <p className="text-2xl font-bold text-gray-800">{result.total_records_ref}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-indigo-100">
                <p className="text-sm text-indigo-600 uppercase tracking-wide font-bold">Missing Found</p>
                <p className="text-3xl font-bold text-indigo-600">{result.missing_records_found}</p>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={handleDownload}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 shadow-sm"
              >
                <svg className="mr-2 -ml-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Missing Data Excel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

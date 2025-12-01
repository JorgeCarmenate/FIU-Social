import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verifyEmail } from '../../utils/api';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const didRun = useRef(false); // Prevent StrictMode double-call

  useEffect(() => {
    if (didRun.current) return;  // Stop the second effect run
    didRun.current = true;

    const verify = async () => {
      try {
        const response = await verifyEmail(token);

        // Treat already-verified or first-time verified as success
        setStatus('success');
        setMessage(response.message || 'Email verified successfully!');
      } catch (err) {
        // Show backend error or fallback message
        const errorMsg =
          err?.response?.data?.error ||
          err?.message ||
          'An error occurred during verification.';

        setStatus('error');
        setMessage(errorMsg);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        {status === 'verifying' && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
            <h2 className="text-2xl font-bold text-gray-900">Verifying your email...</h2>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-green-500 text-6xl">✓</div>
            <h2 className="text-2xl font-bold text-gray-900">Email Verified!</h2>
            <p className="text-gray-600">{message}</p>
            <Link 
              to="/login"
              className="inline-block mt-4 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Go to Login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-red-500 text-6xl">✗</div>
            <h2 className="text-2xl font-bold text-gray-900">Verification Failed</h2>
            <p className="text-gray-600">{message}</p>
            <Link 
              to="/signup"
              className="inline-block mt-4 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Back to Signup
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
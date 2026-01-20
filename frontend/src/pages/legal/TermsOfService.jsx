import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Button from '../../components/ui/Button';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-8">
          {/* Back Button */}
          <Link to="/register">
            <Button variant="ghost" size="sm" className="mb-6 -ml-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Registration
            </Button>
          </Link>

          {/* Header */}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms of Service</h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: January 20, 2026</p>

          {/* Content */}
          <div className="prose prose-blue max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
              <p className="text-gray-700">
                By creating an account and using this classroom management platform, you agree to these Terms of Service. 
                If you don't agree with any part of these terms, please don't use our service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. User Accounts</h2>
              <p className="text-gray-700 mb-2">When you create an account:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>You must provide accurate and complete information</li>
                <li>You're responsible for keeping your password secure</li>
                <li>You must be at least 13 years old to use this service</li>
                <li>You agree not to share your account with others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. User Roles & Responsibilities</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">For Professors:</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Create and manage classrooms responsibly</li>
                    <li>Provide fair and timely grading</li>
                    <li>Respect student privacy and data</li>
                    <li>Ensure all classroom content is appropriate and educational</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">For Students:</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Submit your own original work</li>
                    <li>Respect classroom rules and deadlines</li>
                    <li>Don't share assignment answers inappropriately</li>
                    <li>Communicate respectfully with professors and peers</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Acceptable Use</h2>
              <p className="text-gray-700 mb-2">You agree NOT to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Upload harmful, offensive, or inappropriate content</li>
                <li>Attempt to access other users' accounts or data</li>
                <li>Interfere with the platform's functionality</li>
                <li>Use the service for any illegal purposes</li>
                <li>Spam or harass other users</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Content & Intellectual Property</h2>
              <p className="text-gray-700">
                You own the content you create and upload (assignments, submissions, etc.). By uploading content, 
                you grant us the right to store and display it as necessary to provide the service. We respect 
                academic integrity and will handle all content according to our Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. File Uploads</h2>
              <p className="text-gray-700">
                When uploading files, ensure they don't contain viruses or malware. We reserve the right to 
                remove files that violate these terms. File size limits and supported formats are displayed 
                during upload.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Service Availability</h2>
              <p className="text-gray-700">
                We strive to keep the platform available 24/7, but we don't guarantee uninterrupted access. 
                We may perform maintenance or updates that temporarily affect availability. We'll notify users 
                of planned downtime when possible.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Account Termination</h2>
              <p className="text-gray-700">
                We reserve the right to suspend or terminate accounts that violate these terms. You can also 
                delete your account at any time. Upon termination, your data will be handled according to our 
                Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Limitation of Liability</h2>
              <p className="text-gray-700">
                We provide this service "as is" and aren't responsible for any loss of data, grades, or 
                educational opportunities resulting from service use or interruption. Always keep backup 
                copies of important work.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Changes to Terms</h2>
              <p className="text-gray-700">
                We may update these terms from time to time. We'll notify users of significant changes via 
                email or platform notification. Continued use after changes means you accept the new terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Contact</h2>
              <p className="text-gray-700">
                If you have questions about these terms, please contact us at{' '}
                <a href="mailto:support@classroom.example.com" className="text-blue-600 hover:text-blue-500">
                  support@classroom.example.com
                </a>
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              By using this platform, you acknowledge that you have read and understood these Terms of Service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;

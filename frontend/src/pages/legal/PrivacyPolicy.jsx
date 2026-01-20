import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Button from '../../components/ui/Button';

const PrivacyPolicy = () => {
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: January 20, 2026</p>

          {/* Content */}
          <div className="prose prose-blue max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction</h2>
              <p className="text-gray-700">
                We take your privacy seriously. This Privacy Policy explains how we collect, use, and protect 
                your personal information when you use our classroom management platform. We're committed to 
                transparency and giving you control over your data.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Information We Collect</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">Account Information:</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Name (first and last name)</li>
                    <li>Email address</li>
                    <li>Password (encrypted and securely stored)</li>
                    <li>Role (student or professor)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">Educational Content:</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Classroom enrollments and memberships</li>
                    <li>Assignments and submissions</li>
                    <li>Grades and feedback</li>
                    <li>Files and documents you upload</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">Usage Information:</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Login times and activity logs</li>
                    <li>Platform interactions and feature usage</li>
                    <li>Device and browser information</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Use Your Information</h2>
              <p className="text-gray-700 mb-2">We use your information to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Provide and maintain the classroom management service</li>
                <li>Enable communication between professors and students</li>
                <li>Process and track assignments and submissions</li>
                <li>Send important notifications about your classes</li>
                <li>Improve our platform and user experience</li>
                <li>Ensure security and prevent unauthorized access</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Information Sharing</h2>
              <p className="text-gray-700 mb-2">We share your information only in these specific cases:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>
                  <strong>With Your Professors:</strong> When you join a classroom, your professor can see 
                  your name, email, submissions, and grades
                </li>
                <li>
                  <strong>With Other Students:</strong> Only your name and basic profile information is 
                  visible to classmates (not your grades or submissions)
                </li>
                <li>
                  <strong>Legal Requirements:</strong> If required by law or to protect rights and safety
                </li>
              </ul>
              <p className="text-gray-700 mt-2 font-medium">
                We will NEVER sell your personal information to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Security</h2>
              <p className="text-gray-700">
                We implement industry-standard security measures to protect your data:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4 mt-2">
                <li>Passwords are encrypted using bcrypt hashing</li>
                <li>Secure HTTPS connections for all data transmission</li>
                <li>JWT-based authentication with refresh tokens</li>
                <li>Regular security audits and updates</li>
                <li>Access controls to limit who can view your data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Your Privacy Rights</h2>
              <p className="text-gray-700 mb-2">You have the right to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Access and download your personal data</li>
                <li>Correct inaccurate or incomplete information</li>
                <li>Delete your account and associated data</li>
                <li>Opt-out of non-essential notifications</li>
                <li>Withdraw from classrooms at any time</li>
              </ul>
              <p className="text-gray-700 mt-2">
                To exercise these rights, contact us at{' '}
                <a href="mailto:privacy@classroom.example.com" className="text-blue-600 hover:text-blue-500">
                  privacy@classroom.example.com
                </a>
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Data Retention</h2>
              <p className="text-gray-700">
                We keep your data as long as your account is active. When you delete your account:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4 mt-2">
                <li>Your personal information is permanently deleted within 30 days</li>
                <li>Classroom data may be retained for professors' records (anonymized)</li>
                <li>You can request complete data deletion at any time</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Cookies and Tracking</h2>
              <p className="text-gray-700">
                We use essential cookies to maintain your login session and remember your preferences. 
                We do not use third-party tracking or advertising cookies. You can manage cookies through 
                your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Third-Party Services</h2>
              <p className="text-gray-700">
                We may use third-party services for specific functionality (e.g., email delivery). These 
                services are carefully selected and required to maintain appropriate data protection standards. 
                We don't share more information than necessary with these services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Children's Privacy</h2>
              <p className="text-gray-700">
                Our service is available to users 13 years and older. If you're under 18, please ensure you 
                have parental consent before using the platform. We don't knowingly collect information from 
                children under 13. If we discover such data, we'll delete it promptly.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Changes to This Policy</h2>
              <p className="text-gray-700">
                We may update this Privacy Policy to reflect changes in our practices or legal requirements. 
                We'll notify you of significant changes via email or platform notification. The "Last updated" 
                date at the top will always reflect the most recent version.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Contact Us</h2>
              <p className="text-gray-700">
                If you have questions or concerns about your privacy:
              </p>
              <ul className="list-none text-gray-700 space-y-1 mt-2">
                <li>
                  Email:{' '}
                  <a href="mailto:privacy@classroom.example.com" className="text-blue-600 hover:text-blue-500">
                    privacy@classroom.example.com
                  </a>
                </li>
                <li>
                  Support:{' '}
                  <a href="mailto:support@classroom.example.com" className="text-blue-600 hover:text-blue-500">
                    support@classroom.example.com
                  </a>
                </li>
              </ul>
            </section>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              Your privacy matters to us. We're committed to protecting your personal information and being 
              transparent about how we use it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

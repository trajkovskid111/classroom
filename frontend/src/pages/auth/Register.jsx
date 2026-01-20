import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, UserCircle, GraduationCap } from 'lucide-react';
import { registerSchema } from '../../utils/validationSchemas';
import { useAuth } from '../../hooks/useAuth';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Register = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('student');

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'student'
    }
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      setServerError('');

      await registerUser(data);
      navigate('/dashboard', {
        replace: true,
        state: { message: 'Registration successful! Please verify your email.' }
      });
    } catch (error) {
      setServerError(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setValue('role', role);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Server Error */}
          {serverError && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-start">
              <AlertCircle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{serverError}</p>
            </div>
          )}

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              I am a <span className="text-red-500">*</span>
            </label>
            <Controller
              name="role"
              control={control}
              render={() => (
                <div className="grid w-full grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleRoleChange('student')}
                    className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg transition-all hover:bg-gray-50 ${
                      selectedRole === 'student'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <UserCircle className="h-8 w-8 mb-2 text-gray-600" />
                    <span className="font-medium">Student</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleRoleChange('professor')}
                    className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg transition-all hover:bg-gray-50 ${
                      selectedRole === 'professor'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <GraduationCap className="h-8 w-8 mb-2 text-gray-600" />
                    <span className="font-medium">Professor</span>
                  </Button>
                </div>
              )}
            />
            {errors.role && (
              <p className="text-sm text-red-600 mt-1">{errors.role.message}</p>
            )}
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="First name"
              error={errors.firstName?.message}
              required
              htmlFor="firstName"
            >
              <Input
                id="firstName"
                autoComplete="given-name"
                error={errors.firstName}
                {...register('firstName')}
              />
            </FormField>

            <FormField
              label="Last name"
              error={errors.lastName?.message}
              required
              htmlFor="lastName"
            >
              <Input
                id="lastName"
                autoComplete="family-name"
                error={errors.lastName}
                {...register('lastName')}
              />
            </FormField>
          </div>

          {/* Email Field */}
          <FormField
            label="Email address"
            error={errors.email?.message}
            required
            htmlFor="email"
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              error={errors.email}
              {...register('email')}
            />
          </FormField>

          {/* Password Fields */}
          <FormField
            label="Password"
            error={errors.password?.message}
            required
            htmlFor="password"
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              error={errors.password}
              {...register('password')}
            />
          </FormField>

          <FormField
            label="Confirm password"
            error={errors.confirmPassword?.message}
            required
            htmlFor="confirmPassword"
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword}
              {...register('confirmPassword')}
            />
          </FormField>

          {/* Password Requirements */}
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <p className="text-xs text-blue-800 font-medium mb-2">Password must contain:</p>
            <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
              <li>At least 6 characters</li>
              <li>One uppercase letter</li>
              <li>One lowercase letter</li>
              <li>One number</li>
              <li>One special character</li>
            </ul>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full"
          >
            Create account
          </Button>

          {/* Terms */}
          <p className="text-xs text-center text-gray-600">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="text-blue-600 hover:text-blue-500">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-blue-600 hover:text-blue-500">
              Privacy Policy
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
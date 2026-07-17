import React, { useEffect, useLayoutEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearAvailableRoles } from "../../../features/auth/authSlice";
import { useToast } from "../../../context/ToastContext";

const passwordSchema = Yup.object({
    password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
});

function Login03() {
    const navigate = useNavigate();
    const location = useLocation();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const { user, userId, selectedRole, isAuthenticated, status } = useSelector((state) => state.auth);
    const isLoading = status === "loading";
    const dispatch = useDispatch();
    const toast = useToast();

    const targetRole = location.state?.targetRole;

    useLayoutEffect(() => {
        // If we are authenticated and NOT switching roles, redirect to home
        if (isAuthenticated && !targetRole) {
            navigate("/", { replace: true });
            return;
        }

        // If we are not authenticated and don't have a role to login to, redirect to role selection
        if (!isAuthenticated && !selectedRole && !targetRole) {
            navigate("/onboarding-02", { replace: true });
        }
    }, [selectedRole, isAuthenticated, navigate, targetRole]);

    const handleSubmit = async (values) => {
        try {
            setError(null);

            const emailValue = typeof user === 'string' ? user : (user?.email || user?.user);
            const roleSlug = targetRole?.role_slug || selectedRole?.role_slug;

            if (!roleSlug) {
                setError("Role selection missing. Please try again.");
                return;
            }

            const result = await dispatch(loginUser({
                email: emailValue,
                role_slug: roleSlug,
                password: values.password
            }));

            // Also keep the role name separately in storage as requested


            if (result.error) {
                console.error("Failed to login:", result.payload);
                const errorMsg = result.payload || "Login failed. Please check your credentials.";
                setError(errorMsg);
                toast.error(errorMsg);
                return;
            }


            if (targetRole) {
                toast.success(`Role switched! You are now acting as ${targetRole.name}.`);
            } else {
                toast.success("Login successful! Welcome back");
            }
            
            // Clear available roles now that login is final
            dispatch(clearAvailableRoles());
            
            navigate("/", { replace: true });
        } catch (err) {
            console.error("Error during login submit:", err);
            const errorMsg = "A network error occurred. Please try again.";
            setError(errorMsg);
            toast.error(errorMsg);
        }
    };
    return (
        <main className="bg-white dark:bg-gray-900">
            <div className="relative flex justify-center">
                {/* Content */}
                <div className="w-full md:w-1/2">
                    <div className="min-h-[100dvh] h-full flex flex-col after:flex-1">
                        <div className="flex-1">
                            {/* Header */}
                            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                                {/* Logo */}
                                <Link className="block" to="/">
                                    <svg className="fill-violet-500" xmlns="http://www.w3.org/2000/svg" width={32} height={32}>
                                        <path d="M31.956 14.8C31.372 6.92 25.08.628 17.2.044V5.76a9.04 9.04 0 0 0 9.04 9.04h5.716ZM14.8 26.24v5.716C6.92 31.372.63 25.08.044 17.2H5.76a9.04 9.04 0 0 1 9.04 9.04Zm11.44-9.04h5.716c-.584 7.88-6.876 14.172-14.756 14.756V26.24a9.04 9.04 0 0 1 9.04-9.04ZM.044 14.8C.63 6.92 6.92.628 14.8.044V5.76a9.04 9.04 0 0 1-9.04 9.04H.044Z" />
                                    </svg>
                                </Link>
                            </div>

                            {/* Progress bar */}
                            <div className="px-4 pt-12 pb-8">
                                <div className="max-w-md mx-auto w-full">
                                    <div className="relative">
                                        <div className="absolute left-0 top-1/2 -mt-px w-full h-0.5 bg-gray-200 dark:bg-gray-700/60" aria-hidden="true"></div>
                                        <ul className="relative flex justify-between w-full">
                                            <li>
                                                <Link
                                                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-violet-500 text-white"

                                                >
                                                    1
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-violet-500 text-white"

                                                >
                                                    2
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-violet-500 text-white"

                                                >
                                                    3
                                                </Link>
                                            </li>

                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-4 py-8">
                            <div className="max-w-md mx-auto w-full">
                                {/* Form */}
                                <div className="max-w-sm mx-auto w-full grid gap-4">
                                    <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6 flex justify-center">Enter Your Password</h1>
                                    {/* Form */}
                                    <Formik
                                        initialValues={{
                                            password: "",
                                        }}
                                        validationSchema={passwordSchema}
                                        onSubmit={(values) => {
                                            handleSubmit(values);
                                        }}
                                    >
                                        {({ values, errors, touched, isValid, handleChange }) => (
                                            <Form className="space-y-4">
                                                {/* password */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1" htmlFor="password">
                                                        Password
                                                    </label>

                                                    <div className="relative">
                                                        <Field
                                                            id="password"
                                                            name="password"
                                                            type={showPassword ? "text" : "password"}
                                                            autoFocus
                                                            className="form-input w-full text-gray-900 dark:text-white"
                                                            onChange={(e) => {
                                                                if (error) setError(null);
                                                                handleChange(e);
                                                            }}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                                                        >
                                                            {showPassword ? (
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                </svg>
                                                            ) : (
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                            )}
                                                        </button>
                                                    </div>

                                                    {/* Show error when password is not valid */}
                                                    <ErrorMessage
                                                        name="password"
                                                        component="p"
                                                        className="text-red-500 text-sm mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    {error && <p className="text-red-500 text-sm mt-1 flex justify-center">{error}</p>}
                                                </div>
                                                <div className="flex items-center justify-end mt-6">
                                                    {/* IMPORTANT: button, not Link */}
                                                    <button
                                                        type="submit"
                                                        disabled={!isValid || isLoading}
                                                        className={`btn text-gray-100 ml-3 ${(isValid || !touched) && !isLoading
                                                            ? "bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white cursor-pointer"
                                                            : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed opacity-50"
                                                            }`}
                                                    >
                                                        {isLoading ? (
                                                            <div className="flex items-center">
                                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                                </svg>
                                                                Processing...
                                                            </div>
                                                        ) : "Sign In"}
                                                    </button>
                                                </div>
                                            </Form>
                                        )}
                                    </Formik>


                                </div>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </main>);
}

export default Login03;

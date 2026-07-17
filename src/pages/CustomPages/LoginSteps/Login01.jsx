import React, { useState } from "react";
import { Link, replace, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { login, setUser, fetchRoleByEmail } from "../../../features/auth/authSlice";
import { useToast } from "../../../context/ToastContext";
import { useLayoutEffect } from "react";
import { set } from "date-fns/set";


// Email validation schema
const emailSchema = Yup.object({
    email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
});


function Login01() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, status } = useSelector((state) => state.auth);
    const [error, setError] = useState(null);
    const toast = useToast();
    const isLoading = status === "loading";
    useLayoutEffect(() => {
        if (isAuthenticated) {
            navigate("/", { replace: true });
        }
    }, [isAuthenticated]);
    const handleSubmit = async (values) => {
        dispatch(setUser({ user: values.email }));

        try {
            setError(null);
            const result = await dispatch(fetchRoleByEmail(values.email));

            if (result.error) {
                console.error("Failed to fetch role:", result.payload);
                const errorMsg = result.payload || "Could not retrieve roles for this email.";
                setError(errorMsg);
                toast.error(errorMsg);
                return;
            }

            // Success navigation
            navigate("/onboarding-02");

        } catch (err) {
            console.error("Error during form submit:", err);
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
                                                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400"
                                                >
                                                    2
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400"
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
                                <div className="max-w-sm mx-auto w-full">
                                    <h1 className="text-3xl text-gray-800 dark:text-gray-100 flex justify-center font-bold mb-6">Welcome back!</h1>
                                    {/* Form */}
                                    <Formik
                                        initialValues={{
                                            email: "",
                                        }}
                                        validationSchema={emailSchema}
                                        onSubmit={(values) => {
                                            handleSubmit(values);
                                        }}
                                    >
                                        {({ values, errors, touched, isValid, handleChange }) => (
                                            <Form className="space-y-4">
                                                {/* Email */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1" htmlFor="email">
                                                        Email Address
                                                    </label>

                                                    <Field
                                                        id="email"
                                                        name="email"
                                                        type="email"
                                                        autoFocus
                                                        className="form-input w-full text-gray-900 dark:text-white"
                                                        onChange={(e) => {
                                                            if (error) setError(null);
                                                            handleChange(e);
                                                        }}
                                                    />

                                                    {/* Show error when email is not valid */}
                                                    <ErrorMessage
                                                        name="email"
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
                                                        ) : "Next Step"}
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
        </main>
    );
}

export default Login01;

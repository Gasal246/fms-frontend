import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),

  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export const signupSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),

  name: Yup.string()
    .min(2, "Name is too short")
    .required("Full name is required"),

  role: Yup.string()
    .oneOf(["Designer", "Developer", "Accountant"], "Invalid role")
    .required("Role is required"),

  password: Yup.string()
    .min(6, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "At least one uppercase letter required")
    .matches(/[0-9]/, "At least one number required")
    .required("Password is required"),
});


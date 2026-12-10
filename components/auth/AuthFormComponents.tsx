"use client";

import React from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { motion } from "framer-motion";

export interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  label,
  id,
  error,
  icon: Icon,
  className = "",
  disabled,
  ...rest
}) => {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-xs font-bold text-[var(--auth-ink,#111B3C)] mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--auth-muted,#737B8C)] text-sm pointer-events-none">
            <Icon />
          </div>
        )}
        <input
          id={id}
          disabled={disabled}
          className={`input-premium ${Icon ? "pl-10" : "pl-3.5"} pr-3.5 h-11 text-sm ${
            error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : ""
          } ${className}`}
          {...rest}
        />
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[11px] text-red-600 font-medium mt-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export interface AuthPasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  icon?: React.ComponentType<{ className?: string }>;
  showPassword: boolean;
  onToggleShow: () => void;
  rightLabelAction?: React.ReactNode;
}

export const AuthPasswordInput: React.FC<AuthPasswordInputProps> = ({
  label,
  id,
  error,
  icon: Icon,
  showPassword,
  onToggleShow,
  rightLabelAction,
  className = "",
  disabled,
  ...rest
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="block text-xs font-bold text-[var(--auth-ink,#111B3C)]">
          {label}
        </label>
        {rightLabelAction}
      </div>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--auth-muted,#737B8C)] text-sm pointer-events-none">
            <Icon />
          </div>
        )}
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          disabled={disabled}
          className={`input-premium ${Icon ? "pl-10" : "pl-3.5"} pr-10 h-11 text-sm ${
            error ? "border-red-400 focus:border-red-500" : ""
          } ${className}`}
          {...rest}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={onToggleShow}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] transition-colors p-1 cursor-pointer"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
        </button>
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[11px] text-red-600 font-medium mt-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export interface AuthSubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  loadingText?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
  children,
  isLoading,
  loadingText = "Processing...",
  icon: Icon,
  className = "",
  disabled,
  ...rest
}) => {
  return (
    <button
      type="submit"
      disabled={isLoading || disabled}
      className={`button-premium w-full h-11 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${className}`}
      {...rest}
    >
      {isLoading ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {Icon && <Icon className="text-sm" />}
        </>
      )}
    </button>
  );
};


"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordField({
  id,
  name,
  className,
}: {
  id: string;
  name: string;
  className: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-[#3b2a52]">
        Password
      </label>
      <div className="relative">
        <input
          id={id}
          required
          name={name}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`${className} pr-12`}
          placeholder="Your password"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-0 top-1.5 flex h-12 w-12 items-center justify-center rounded-lg text-[#69408e] hover:text-[#1b053e] focus-visible:outline-2 focus-visible:outline-[#5f2295]"
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
}
"use client";

import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        style: {
          background: '#16161D',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          color: 'white',
          maxWidth: '280px',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
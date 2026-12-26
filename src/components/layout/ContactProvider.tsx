"use client";

import { createContext, useContext, type ReactNode } from "react";

import { CONTACT, type ContactInfo } from "@/data/site";

const ContactContext = createContext<ContactInfo>(CONTACT);

/** Gives client components the contact details saved in the admin. */
export function ContactProvider({
  value,
  children,
}: {
  value: ContactInfo;
  children: ReactNode;
}) {
  return <ContactContext value={value}>{children}</ContactContext>;
}

export const useContact = () => useContext(ContactContext);

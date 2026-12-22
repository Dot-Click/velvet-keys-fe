import { api } from "@/lib/apiClient";

/** Website contact form. Backend: velvet-keys-be/app/api/v1/contact.py. */

export const CONTACT_TOPICS = [
  "general",
  "list_property",
  "invest",
  "travel",
  "maintenance",
  "training",
] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface ContactEnquiry {
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
  /** Hidden field that only bots fill in */
  website: string;
}

export function sendContactEnquiry(enquiry: ContactEnquiry): Promise<void> {
  return api.post("/contact", enquiry);
}

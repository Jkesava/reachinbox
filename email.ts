export type AICategory =
  | 'Interested'
  | 'Meeting Booked'
  | 'Not Interested'
  | 'Spam'
  | 'Out of Office'
  | 'Uncategorized';

export interface EmailDocument {
  id: string;            // IMAP UID or Message-ID
  accountId: string;     // email account identifier
  folder: string;        // INBOX, Sent, etc.
  subject: string;
  body: string;          // plaintext
  from: string;
  to: string[];
  date: string;          // ISO string for ES date
  aiCategory: AICategory;
  indexedAt: string;     // ISO
}

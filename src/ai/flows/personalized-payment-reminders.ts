// src/ai/flows/personalized-payment-reminders.ts
'use server';

/**
 * @fileOverview Generates personalized payment reminders for students based on their payment history and outstanding balance.
 *
 * - generatePaymentReminder - A function that generates a personalized payment reminder message.
 * - PaymentReminderInput - The input type for the generatePaymentReminder function.
 * - PaymentReminderOutput - The return type for the generatePaymentReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PaymentReminderInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  outstandingBalance: z.number().describe('The outstanding balance of the student.'),
  paymentHistory: z.string().describe('The payment history of the student.'),
  dueDate: z.string().describe('The due date for the payment (format: YYYY-MM-DD).'),
});
export type PaymentReminderInput = z.infer<typeof PaymentReminderInputSchema>;

const PaymentReminderOutputSchema = z.object({
  reminderMessage: z.string().describe('The personalized payment reminder message.'),
});
export type PaymentReminderOutput = z.infer<typeof PaymentReminderOutputSchema>;

export async function generatePaymentReminder(input: PaymentReminderInput): Promise<PaymentReminderOutput> {
  return paymentReminderFlow(input);
}

const paymentReminderPrompt = ai.definePrompt({
  name: 'paymentReminderPrompt',
  input: {schema: PaymentReminderInputSchema},
  output: {schema: PaymentReminderOutputSchema},
  prompt: `You are an AI assistant designed to generate personalized payment reminder messages for tutors.

  Consider the student's name, outstanding balance, payment history, and due date to create a polite and effective reminder.
  Be encouraging and understanding while clearly stating the amount due and the deadline.

  Student Name: {{{studentName}}}
  Outstanding Balance: {{{outstandingBalance}}}
  Payment History: {{{paymentHistory}}}
  Due Date: {{{dueDate}}}

  Generate a personalized payment reminder message:
  `,
});

const paymentReminderFlow = ai.defineFlow(
  {
    name: 'paymentReminderFlow',
    inputSchema: PaymentReminderInputSchema,
    outputSchema: PaymentReminderOutputSchema,
  },
  async input => {
    const {output} = await paymentReminderPrompt(input);
    return output!;
  }
);

import { tool } from "@openai/agents";
import { sendMessage } from "../api/telegramApiClient.js";
import z from "zod";

export const sendNoteTool = tool({
    name: 'send_note_to_telegram',
    description: 'Send a note to user\'s Telegram account.',
    parameters: z.object({
        text: z.string().describe('The text of the note to send to Telegram.')
    }),
    async execute({ text }) {
        return sendMessage(text);
    }
})

import { tool } from "@openai/agents";
import { getSchedule } from "../api/multiplexClient.js";
import z from "zod";

export const getCinemaScheduleTool = tool({
    name: 'get_cinema_schedule',
    description: 'Get the cinema schedule for a specific date. Prices such as 15000 corresponds to 150 UAH 00 kop.',
    parameters: z.object({
        date: z.string().describe('The date to get the cinema schedule for.'),
    }),
    async execute({date}) {
        return getSchedule(date);
    }
})

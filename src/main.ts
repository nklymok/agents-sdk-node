import { config as loadEnv } from 'dotenv';
import { createInterface } from 'node:readline/promises';
import type { Interface as ReadlineInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { randomUUID } from 'node:crypto';
import {
  Agent,
  InputGuardrailTripwireTriggered,
  run,
  Runner,
  user,
} from '@openai/agents';
import type { AgentInputItem, InputGuardrail } from '@openai/agents';
import z from 'zod';
import { getCinemaScheduleTool } from './tools/getCinemaScheduleTool.js';
import { getMovieReviewsTool } from './tools/getMovieReviewsTool.js';
import { sendNoteTool } from './tools/sendNoteTool.js';

loadEnv();

const now = new Date();
const date = `${String(now.getDate()).padStart(2, '0')}${String(now.getMonth() + 1).padStart(2, '0')}${now.getFullYear()}`;
const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' });

const movieGuardrailOutput = z.object({
  reasoning: z.string(),
  is_about_movies: z.boolean(),
})

const guardrailAgent = new Agent({
  name: 'Guardrail Agent',
  instructions: 'Make sure user only talks about movies and cinema.',
  outputType: movieGuardrailOutput,
})

const movieGuardrail: InputGuardrail = {
  name: 'Movie Guardrail',
  async execute({ input, context }) {
    const result = await run(guardrailAgent, input, { context });
    const finalOutput = result.finalOutput ?? { reasoning: 'No output generated.', is_about_movies: false };
    return {
      outputInfo: finalOutput,
      tripwireTriggered: !finalOutput.is_about_movies
    }
  }
}

const movieExpert = new Agent({
  name: 'Movie Expert Agent',
  handoffDescription: 'Specialist for movie suggestions & recommendations. Has access to movie schedule in a local cinema.',
  instructions: `You are an expert in suggesting movies. You can ask user for a specific date and pass it to the get_schedule tool. Pass the date in format ddmmyyyy. Today is ${date} and it's ${dayOfWeek}.`,
  tools: [getCinemaScheduleTool]
});

const movieRatingExpert = new Agent({
  name: 'Movie Rating Expert Agent',
  handoffDescription: 'Specialist in looking up opinions, reviews, and public ratings of movies.',
  instructions: 'You are an expert in looking up opinions, reviews, and public ratings of movies. Tell user the rating, the overview, and release date.',
  tools: [getMovieReviewsTool]
})

const notesAgent = new Agent({
  name: 'Notes Agent',
  handoffDescription: 'Call this agent when user wants to send a note in Telegram.',
  instructions: 'You are a notes agent, you can send notes to user\'s Telegram chat. You already know user\'s Telegram chat id. Be sure to send useful information like dates, times, movie titles, etc, ticket prices if available, interesting facts about the movie if available.',
  tools: [sendNoteTool]
})

const triageAgent = new Agent({
  name: 'Main Triage Agent',
  instructions:
    'You are the main triage agent. You always delegate tasks to other agents and never answer to user yourself.',
  handoffs: [movieExpert, movieRatingExpert, notesAgent],
  inputGuardrails: [movieGuardrail],
});

type AgentHistory = string | AgentInputItem[] | undefined;

async function promptUser(rl: ReadlineInterface, message: string): Promise<string> {
  const answer = await rl.question(message);
  return answer.trim();
}

const EXIT_COMMANDS = new Set(['exit', 'quit', 'q']);

function shouldExit(value: string): boolean {
  return EXIT_COMMANDS.has(value.toLowerCase());
}

function appendUserMessage(history: AgentHistory, message: string): AgentInputItem[] {
  const baseHistory =
    typeof history === 'string'
      ? [user(history)]
      : Array.isArray(history)
        ? history
        : [];
  return [...baseHistory, user(message)];
}

async function streamAgentResponse(
  runner: Runner,
  agentInput: AgentHistory,
): Promise<AgentInputItem[]> {
  const stream = await runner.run(triageAgent, agentInput ?? 'Hello!', {
    stream: true,
  });
  const textStream = stream.toTextStream({ compatibleWithNodeStreams: true });

  for await (const chunk of textStream) {
    output.write(String(chunk));
  }
  output.write('\n');
  await stream.completed;

  return stream.history;
}

async function getUserFollowUp(rl: ReadlineInterface): Promise<string | undefined> {
  const userMessage = await promptUser(rl, 'You: ');
  return shouldExit(userMessage) ? undefined : userMessage;
}

async function main() {
  const runner = new Runner({
    workflowName: 'Cinema talk',
    groupId: randomUUID(),
  });

  const rl = createInterface({ input, output });
  output.write("Type 'exit' to end the conversation.\n\n");

  let history: AgentHistory = 'Hello!';

  while (true) {
    try {
      history = await streamAgentResponse(runner, history);

      const userMessage = await getUserFollowUp(rl);
      if (!userMessage) break;

      history = appendUserMessage(history, userMessage);
    } catch (error) {
      if (error instanceof InputGuardrailTripwireTriggered) {
        output.write("\nThis assistant can only help with cinema and movie-related questions.\n\n");
        const userMessage = await getUserFollowUp(rl);
        if (!userMessage) break;
        history = appendUserMessage(undefined, userMessage);
        continue;
      }

      if (error instanceof Error) {
        console.error('Unexpected error:', error.message);
      } else {
        console.error('Unexpected error:', error);
      }
      break;
    }
  }

  rl.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

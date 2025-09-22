import { tool } from "@openai/agents";
import { getMovieByUaName } from "../api/tmdbApiClient.js";
import z from "zod";

export const getMovieReviewsTool = tool({
    name: 'get_movie_reviews',
    description: 'Get reviews and ratings for a specific movie. Movie name must be in Ukrainian.',
    parameters: z.object({
        movie_name: z.string().describe('The name of the movie in Ukrainian.')
    }),
    async execute({ movie_name }) {
        return getMovieByUaName(movie_name);
    }
})
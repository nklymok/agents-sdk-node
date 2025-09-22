import { load } from 'cheerio';

export interface CinemaSession {
  time: string | null;
  lowestPrice: string | null;
  highestPrice: string | null;
}

export interface CinemaMovie {
  title: string;
  age: string;
  sessions: CinemaSession[];
}

export type CinemaSchedule = Record<string, CinemaMovie[]>;

const MULTIPLEX_URL = 'https://multiplex.ua/cinema/lviv/spartak';

export async function getSchedule(
  selectedDate?: string | null,
): Promise<CinemaSchedule | CinemaMovie[]> {
  const response = await fetch(MULTIPLEX_URL);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to fetch cinema schedule: ${response.status} ${message}`);
  }

  const html = await response.text();
  const $ = load(html);
  const container = $('div.cinema_schedule_films').first();

  if (!container || container.length === 0) {
    throw new Error('Could not find the schedule container in the HTML.');
  }

  const schedule: CinemaSchedule = {};

  container.find('div.cinema_inside').each((_, element) => {
    const date = $(element).attr('data-date');
    if (!date) {
      return;
    }

    const movies: CinemaMovie[] = [];

    $(element)
      .find('div.film')
      .each((__, filmEl) => {
        const film = $(filmEl);
        const posterTitle = film.find('a[title]').first().attr('title');
        const infoTitle = film.find('a.title').first().text().trim();
        const title = posterTitle ?? (infoTitle || 'Unknown Title');

        const age = film.find('span.age').first().text().trim() || 'N/A';

        const sessions: CinemaSession[] = [];
        film
          .find('div.info div.sessions a.ns')
          .each((___, sessionEl) => {
            const session = $(sessionEl);
            const time = session.find('p.time').first().text().trim() || null;
            const lowestPrice = session.attr('data-low') ?? null;
            const highestPrice = session.attr('data-high') ?? null;

            sessions.push({
              time,
              lowestPrice,
              highestPrice,
            });
          });

        movies.push({
          title,
          age,
          sessions,
        });
      });

    schedule[date] = movies;
  });

  if (selectedDate) {
    return schedule[selectedDate] ?? [];
  }

  return schedule;
}

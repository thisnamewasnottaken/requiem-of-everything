import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type {
  Composer,
  Composition,
  HistoricalEvent,
  Instrument,
  InstrumentFamily,
  MusicalEraDefinition,
  MusicalTerm,
  TermCategory,
} from "@/types";

import composersData from "@/data/composers.json";
import compositionsData from "@/data/compositions.json";
import eventsData from "@/data/events.json";
import erasData from "@/data/eras.json";
import termsData from "@/data/terms.json";
import instrumentsData from "@/data/instruments.json";

// ---------------------------------------------------------------------------
// Internal helpers — compute full translated arrays, memoised per language
// ---------------------------------------------------------------------------

function useTranslatedComposers(): Composer[] {
  const { t } = useTranslation("composers");
  return useMemo(
    () =>
      (composersData as Composer[]).map((c) => ({
        ...c,
        name: t(`${c.id}.name`, { defaultValue: c.name }),
        shortName: t(`${c.id}.shortName`, { defaultValue: c.shortName }),
        biography: t(`${c.id}.biography`, { defaultValue: c.biography }),
        birthPlace: t(`${c.id}.birthPlace`, { defaultValue: c.birthPlace }),
        nationality: t(`${c.id}.nationality`, {
          defaultValue: c.nationality,
        }),
        wikipediaSlug: t(`${c.id}.wikipediaSlug`, {
          defaultValue: c.wikipediaSlug,
        }),
      })),
    [t],
  );
}

function useTranslatedCompositions(): Composition[] {
  const { t } = useTranslation("compositions");
  return useMemo(
    () =>
      (compositionsData as Composition[]).map((c) => ({
        ...c,
        title: t(`${c.id}.title`, { defaultValue: c.title }),
        description: t(`${c.id}.description`, {
          defaultValue: c.description,
        }),
        significance: t(`${c.id}.significance`, {
          defaultValue: c.significance ?? "",
        }) || undefined,
        instrumentation: t(`${c.id}.instrumentation`, {
          defaultValue: c.instrumentation,
        }),
        ...(c.key ? { key: t(`${c.id}.key`, { defaultValue: c.key }) } : {}),
        wikipediaSlug: t(`${c.id}.wikipediaSlug`, {
          defaultValue: c.wikipediaSlug ?? "",
        }) || undefined,
      })),
    [t],
  );
}

function useTranslatedEvents(): HistoricalEvent[] {
  const { t } = useTranslation("events");
  return useMemo(
    () =>
      (eventsData as HistoricalEvent[]).map((e) => ({
        ...e,
        title: t(`${e.id}.title`, { defaultValue: e.title }),
        description: t(`${e.id}.description`, {
          defaultValue: e.description,
        }),
        musicalSignificance: t(`${e.id}.musicalSignificance`, {
          defaultValue: e.musicalSignificance ?? "",
        }) || undefined,
        region: t(`${e.id}.region`, {
          defaultValue: e.region ?? "",
        }) || undefined,
        wikipediaSlug: t(`${e.id}.wikipediaSlug`, {
          defaultValue: e.wikipediaSlug,
        }),
      })),
    [t],
  );
}

function useTranslatedEras(): MusicalEraDefinition[] {
  const { t } = useTranslation("eras");
  return useMemo(
    () =>
      (erasData as MusicalEraDefinition[]).map((e) => ({
        ...e,
        name: t(`${e.id}.name`, { defaultValue: e.name }),
        description: t(`${e.id}.description`, {
          defaultValue: e.description,
        }),
        characteristics: (
          t(`${e.id}.characteristics`, {
            returnObjects: true,
            defaultValue: e.characteristics,
          }) as string[]
        ),
      })),
    [t],
  );
}

// ---------------------------------------------------------------------------
// Public hooks
// ---------------------------------------------------------------------------

/**
 * Returns a single composition by ID (with translated fields).
 */
export function useComposition(id: string): Composition | undefined {
  const compositions = useTranslatedCompositions();
  return useMemo(() => compositions.find((c) => c.id === id), [compositions, id]);
}

/**
 * Returns all composers (with translated fields).
 * Today: static JSON import merged with i18n namespace.
 * Tomorrow: could be an async API call via useSWR/React Query.
 */
export function useComposers(): Composer[] {
  return useTranslatedComposers();
}

/**
 * Returns a single composer by ID (with translated fields).
 */
export function useComposer(id: string): Composer | undefined {
  const composers = useTranslatedComposers();
  return useMemo(() => composers.find((c) => c.id === id), [composers, id]);
}

/**
 * Returns all compositions (with translated fields).
 */
export function useCompositions(): Composition[] {
  return useTranslatedCompositions();
}

/**
 * Returns compositions for a specific composer (with translated fields).
 */
export function useCompositionsByComposer(composerId: string): Composition[] {
  const compositions = useTranslatedCompositions();
  return useMemo(
    () => compositions.filter((c) => c.composerId === composerId),
    [compositions, composerId],
  );
}

/**
 * Returns all historical events (with translated fields).
 */
export function useEvents(): HistoricalEvent[] {
  return useTranslatedEvents();
}

/**
 * Returns all musical era definitions (with translated fields).
 */
export function useEras(): MusicalEraDefinition[] {
  return useTranslatedEras();
}

/**
 * Returns composers who were alive during a given year (with translated fields).
 */
export function useContemporaries(year: number): Composer[] {
  const composers = useTranslatedComposers();
  return useMemo(
    () =>
      composers.filter(
        (c) =>
          c.birthYear <= year &&
          (c.deathYear === null || c.deathYear >= year),
      ),
    [composers, year],
  );
}

/**
 * Returns composers whose lifespans overlap with a given composer (with translated fields).
 */
export function useComposerContemporaries(composerId: string): Composer[] {
  const composers = useTranslatedComposers();
  return useMemo(() => {
    const composer = composers.find((c) => c.id === composerId);
    if (!composer) return [];

    return composers.filter((c) => {
      if (c.id === composerId) return false;
      const deathYear = composer.deathYear ?? 2025;
      const otherDeathYear = c.deathYear ?? 2025;
      return c.birthYear < deathYear && otherDeathYear > composer.birthYear;
    });
  }, [composers, composerId]);
}

/**
 * Returns compositions written within a given year range (with translated fields).
 */
export function useCompositionsInRange(
  startYear: number,
  endYear: number,
): Composition[] {
  const compositions = useTranslatedCompositions();
  return useMemo(
    () =>
      compositions.filter(
        (c) => c.yearComposed >= startYear && c.yearComposed <= endYear,
      ),
    [compositions, startYear, endYear],
  );
}

/**
 * Returns events occurring within a given year range (with translated fields).
 */
export function useEventsInRange(
  startYear: number,
  endYear: number,
): HistoricalEvent[] {
  const events = useTranslatedEvents();
  return useMemo(
    () =>
      events.filter(
        (e) => e.year <= endYear && (e.endYear ?? e.year) >= startYear,
      ),
    [events, startYear, endYear],
  );
}

// ---------------------------------------------------------------------------
// Musical Terms / Glossary hooks
// ---------------------------------------------------------------------------

function useTranslatedTerms(): MusicalTerm[] {
  const { t } = useTranslation("terms");
  return useMemo(
    () =>
      (termsData as MusicalTerm[]).map((term) => ({
        ...term,
        term: t(`${term.id}.term`, { defaultValue: term.term }),
        shortDefinition: t(`${term.id}.shortDefinition`, { defaultValue: term.shortDefinition }),
        longDefinition: t(`${term.id}.longDefinition`, { defaultValue: term.longDefinition }),
        wikipediaSlug: t(`${term.id}.wikipediaSlug`, {
          defaultValue: term.wikipediaSlug,
        }),
      })),
    [t],
  );
}

export function useTerms(): MusicalTerm[] {
  return useTranslatedTerms();
}

export function useTerm(id: string): MusicalTerm | undefined {
  const terms = useTranslatedTerms();
  return useMemo(() => terms.find((t) => t.id === id), [terms, id]);
}

export function useTermsByCategory(category: TermCategory): MusicalTerm[] {
  const terms = useTranslatedTerms();
  return useMemo(
    () => terms.filter((t) => t.categories.includes(category)),
    [terms, category],
  );
}

// ---------------------------------------------------------------------------
// Instrument hooks
// ---------------------------------------------------------------------------

function useTranslatedInstruments(): Instrument[] {
  const { t } = useTranslation("instruments");
  return useMemo(
    () =>
      (instrumentsData as Instrument[]).map((inst) => ({
        ...inst,
        name: t(`${inst.id}.name`, { defaultValue: inst.name }),
        role: t(`${inst.id}.role`, { defaultValue: inst.role }),
        description: t(`${inst.id}.description`, { defaultValue: inst.description }),
        wikipediaSlug: t(`${inst.id}.wikipediaSlug`, {
          defaultValue: inst.wikipediaSlug,
        }),
      })),
    [t],
  );
}

export function useInstruments(): Instrument[] {
  return useTranslatedInstruments();
}

export function useInstrument(id: string): Instrument | undefined {
  const instruments = useTranslatedInstruments();
  return useMemo(() => instruments.find((i) => i.id === id), [instruments, id]);
}

export function useInstrumentsByFamily(family: InstrumentFamily): Instrument[] {
  const instruments = useTranslatedInstruments();
  return useMemo(
    () => instruments.filter((i) => i.family === family),
    [instruments, family],
  );
}

import { readFileSync } from 'node:fs'
import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

export const languages = ['en', 'es'] as const
export type Language = (typeof languages)[number]

// Tests read the generated content, so adding a project or a credential never needs a test change.
const readData = (name: string) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'))

type CaseBlock = { h?: string; h3?: string; p?: string; ul?: string[]; table?: { head?: string[]; rows: string[][]; caption?: string } }
type Project = { name: string; kind: 'project' | 'open_source'; description: string; detail: string; stack: string[]; href: string | null; images: { src: string; alt: string }[]; caseStudy: CaseBlock[] | null }

export const homeProjectCount = 3

/** A project in a private repo has no link at all, instead of one that ends in a 404. */
export const expectLink = (link: Locator, href: string | null) =>
  href ? expect(link).toHaveAttribute('href', href) : expect(link).toHaveCount(0)

export const copy: Record<Language, { title: string; nav: string[] }> = readData('copy')
const allProjects: Record<Language, Project[]> = readData('projects')
const ofKind = (kind: Project['kind']) => Object.fromEntries(languages.map((language) =>
  [language, allProjects[language].filter((project) => project.kind === kind)])) as Record<Language, Project[]>
/** Own projects: the home hand and the deck. */
export const projects = ofKind('project')
/** Contributions to other people's repos: their own section, never in the deck. */
export const contributions = ofKind('open_source')
export const skills: Record<Language, { title: string }[]> = readData('skills')
export const timeline: Record<Language, { title: string }[]> = readData('timeline')
export const techDemand: string[] = readData('demand')
export const credentials: Record<Language, { certifications: unknown[]; achievements: unknown[] }> = readData('credentials')

export async function openIn(page: Page, language: Language) {
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem('language-seeded')) {
      localStorage.setItem('portfolio-language', value)
      sessionStorage.setItem('language-seeded', '1')
    }
  }, language)
  await page.goto('./')
  // the h1 is already in the prerendered HTML: wait until React has hydrated it
  await page.locator('html[data-app="ready"]').waitFor({ state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
}

/** Forces lazy images to load and waits until each one has settled. */
export async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images)
    images.forEach((image) => { image.loading = 'eager' })
    // `complete` is also true for an image that already failed: its error event will not fire again
    await Promise.all(images.map((image) => image.complete
      ? undefined
      : new Promise((resolve) => {
          image.addEventListener('load', resolve, { once: true })
          image.addEventListener('error', resolve, { once: true })
        })))
  })
}

export async function openDeck(page: Page) {
  await page.locator('.deck-button').click()
  await page.locator('.deck-dialog[open]').waitFor()
}

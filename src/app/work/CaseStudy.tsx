import type { ReactNode } from 'react'

import { CaseLayout } from '@/app/work/CaseLayout'
import { cases } from '@/app/work/cases'
import { Button } from '@/components/ui/Button'
import { TextBlur } from '@/components/ui/TextBlur'

interface CaseStudyProps {
  slug: typeof cases[number]['slug']
  tags?: string[]
  links: Record<string, string>
  summary: Record<string, string>
  children: ReactNode
}

export function CaseStudy({ slug, tags, links, summary, children }: CaseStudyProps) {
  const index = cases.findIndex(project => project.slug === slug)
  const project = cases[index]
  const [industry, country, year, length] = project.info
  const closeHref = `/work?case=${slug}`
  const previous = <Button as="a" href={`/work/${cases[(index + 1) % cases.length].slug}`} label="Previous" />
  const next = <Button as="a" href={`/work/${cases[(index + cases.length - 1) % cases.length].slug}`} label="Next" />

  return (
    <CaseLayout slug={slug} closeHref={closeHref}>
      <header className="relative grid-container my-2.5 lg:gap-y-20 pb-10">
        <div className="col-span-full flex gap-5 items-start justify-between md:justify-end md:gap-10 md:absolute md:top-0 md:right-0 lg:gap-[45px]">
          {previous}
          {next}
        </div>

        <div className="col-span-full mt-10 mb-12 md:mt-0 md:mb-24 lg:col-span-full lg:order-first">
          <h1 className="text-nowrap text-[12vw] md:text-[60px] lg:text-[4vw] tracking-normal leading-[90%] uppercase -rotate-2 md:-mt-2.5 lg:-mt-5">
            <TextBlur isBold>{project.title}</TextBlur>
          </h1>
        </div>

        <div className="flex flex-col items-start gap-[5px] blur-regular uppercase p4 leading-none">
          {(tags ?? project.tags).map(tag => <div key={tag}>{tag}</div>)}
        </div>

        <div className="flex flex-col items-start gap-[5px]">
          {Object.entries(links).map(([label, href]) => <Button key={label} as="a" href={href} label={label} />)}
        </div>

        <div className="flex flex-col gap-5 mt-4 md:mt-0 md:gap-3 lg:col-start-4 lg:max-w-[180px]">
          {Object.entries(summary).map(([label, text]) => (
            <div key={label} className="flex flex-col gap-[3px]">
              <h2 className="blur-regular uppercase p4">{label}</h2>
              <div className="p5"><p>{text}</p></div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 mt-4 md:mt-0 md:w-[130px] md:ml-auto lg:w-auto lg:ml-0">
          {Object.entries({ Country: country, Industry: industry, Length: length, Year: year }).map(([label, value]) => (
            <div key={label} className="flex flex-col gap-[3px]">
              <h2 className="blur-regular uppercase p4">{label}</h2>
              <div className="p5">{value}</div>
            </div>
          ))}
        </div>
      </header>

      {children}

      <footer className="flex justify-center gap-10">
        {previous}
        <Button as="a" href={closeHref} label="Close" />
        {next}
      </footer>
    </CaseLayout>
  )
}

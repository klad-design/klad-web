import { CaseStudy } from '@/app/work/CaseStudy'
import { datalaneMedia } from '@/app/work/datalane/media'
import { mediaSizes, SectionMedia, SectionText } from '@/app/work/sections'
import { CaseVideo } from '@/components/ui/CaseVideo'

const sections = [
  { type: 'media', src: '1.avif', width: 3440, height: 2200, alt: 'Datalane website hero with a blue network and the headline Scraping the mess isn’t enough' },
  { type: 'media', src: '2.avif', width: 3440, height: 1934, alt: 'White data points and circular diagrams across a black brand graphic' },
  { type: 'text', align: 'center', paragraphs: ['Klad authored Datalane’s complete design system, from brand identity and art direction to web and product design, illustrations, and motion. An experimental first direction helped sharpen the brief. Datalane wanted the confidence of a focused identity that enterprise buyers could trust. We narrowed the palette to black, white and blue, and let individual data points become the foundation of the graphic system.'] },
  { type: 'media', src: '3.avif', width: 3440, height: 1934, alt: 'Blue tinted aerial view of city streets and buildings' },
  { type: 'media', src: '4.avif', width: 3440, height: 1934, alt: 'Lists of local business data fields arranged on a white background' },
  { type: 'media', src: '5.avif', video: '01', width: 3440, height: 1934, alt: 'Minimal loading indicator on a blue background' },
  { type: 'text', align: 'right', paragraphs: ['Each dot represents both a point in Datalane’s data layer and a local business on a map. Together, the dots form a recognisable monogram. Across the wider identity, they become maps, charts, diagrams and illustrations: many small pieces making a larger picture.', 'We paired direct sans-serif headings with serif body text that feels more comfortable across longer reads. Geist Mono gives labels and technical moments their own voice.'] },
  { type: 'media', src: '6.avif', video: '09', width: 3440, height: 2052, alt: 'White Datalane wordmark and dotted symbol on black' },
  { type: 'text', align: 'center', paragraphs: ['Data visualisation is the core of the system. Maps locate businesses. Plots reveal coverage, gaps and distribution. Diagrams show how scattered records become usable information. The same dots that form the logo help Datalane explain what its technology knows.'] },
  { type: 'media', src: '7.avif', width: 3448, height: 1934, alt: 'Blue data diagram showing missing and duplicate inputs' },
  { type: 'pair', images: [{ src: '8-left.avif', width: 1720, height: 1934, alt: 'ABC Oracle and Geist Mono type specimens' }, { src: '8-right.avif', width: 1720, height: 1934, alt: 'Datalane data receipt on blue' }] },
  { type: 'media', src: '9.avif', width: 3440, height: 2052, alt: 'Oversized white Datalane wordmark on blue' },
  { type: 'media', src: '10.avif', width: 3440, height: 1934, alt: 'Datalane colour palette with blue, greyscale and coral swatches' },
  { type: 'media', src: '11.avif', video: '02', width: 3440, height: 1934, alt: 'Datalane navigation labels over a black network diagram' },
  { type: 'text', align: 'left', paragraphs: ['Klad designed Datalane’s website, product interfaces and social templates as parts of one visual system. On the website, a headline frames the problem while a map or chart shows what Datalane can uncover. In the app, the same visual language helps people work with that information. On social channels, it makes even a quick post recognisably Datalane.'] },
  { type: 'grid', images: [
    { src: '12-top-left.avif', video: '03', width: 1720, height: 1934, alt: 'Rotating globe with the message See the whole market, not just the nearest contacts' },
    { src: '12-top-right.avif', width: 1720, height: 1934, alt: 'Restaurant customer photograph with Datalane business data labels' },
    { src: '12-bottom-left.avif', width: 1720, height: 1934, alt: 'Blue pedestrian crossing photograph framed by Datalane network graphics' },
    { src: '12-bottom-right.avif', video: '11', width: 1720, height: 1934, alt: 'Datalane local business points on a street map' },
  ] },
  { type: 'media', src: '13.avif', width: 3440, height: 1934, alt: 'Dotted Datalane symbol centred on black' },
  { type: 'media', src: '14.avif', width: 3440, height: 1336, alt: 'Pedestrian crossing campaign about freeing sales representatives from manual research' },
  { type: 'media', src: '15.avif', width: 3440, height: 2052, alt: 'Datalane social post about reaching buyers who spend their days on site' },
  { type: 'media', src: '16.avif', width: 3440, height: 2052, alt: 'Blue Datalane campaign poster displayed at a bus shelter' },
  { type: 'text', align: 'right', paragraphs: ['A dot changes meaning depending on where it appears. In the monogram, points form a single recognisable shape. On a map, each one locates a business. In a chart, points show distribution, gaps, or relationships that are difficult to see in a spreadsheet. The same unit can carry the identity at different scales, from an app icon to an explanation of an entire market.'] },
  { type: 'pair', images: [{ src: '17-left.avif', video: '05', width: 1720, height: 1934, alt: 'Blue Datalane cap on a pale patterned background' }, { src: '17-right.avif', width: 1720, height: 1934, alt: 'Back view of a person in a blue Datalane hoodie' }] },
  { type: 'media', src: '18.avif', width: 3440, height: 1934, alt: 'Blue beaded Datalane lanyard with a key' },
  { type: 'pair', images: [{ src: '19-left.avif', width: 1720, height: 1938, alt: 'Datalane letterhead on blue' }, { src: '19-right.avif', width: 1720, height: 1938, alt: 'Datalane printed cards on a dark background' }] },
  { type: 'media', src: '20.avif', width: 3442, height: 1934, alt: 'Front and back of a black Datalane hoodie against blue' },
  { type: 'text', align: 'center', paragraphs: ['The first Datalane selling guide ran to more than 80 pages. Klad designed its structure for screen and print and created its isometric illustrations, GTM diagrams and data visualisations built in R. It gave the identity room to explain complex ideas at length.'] },
  { type: 'media', src: '21.avif', video: '04', width: 3440, height: 1934, alt: 'Collage of Datalane social posts with product messages and data graphics' },
  { type: 'media', src: '22.avif', width: 3440, height: 2052, alt: 'Four pages from the Datalane selling guide' },
  { type: 'media', src: '23.avif', video: '12', width: 3440, height: 2052, alt: 'Person working on a laptop displaying a Datalane product page' },
  { type: 'media', src: '24.avif', width: 3440, height: 1934, alt: 'Printed Datalane data cleanup kit in clear packaging' },
  { type: 'text', align: 'right', paragraphs: ['Klad created Datalane’s motion language and sound identity. In motion, points gather, separate and settle into a larger picture. That movement from many to one shapes the easing, pacing and rhythm of transitions. We carried the rhythm into sound: an entry cue, background melodies and small sonic details make a Datalane video recognisable even without the image.'] },
  { type: 'pair', images: [{ src: '25-left.avif', width: 1720, height: 1934, alt: 'Datalane campaign interface over blue aerial imagery' }, { src: '25-right.avif', width: 1720, height: 1934, alt: 'Datalane browser interface on a dark graphic background' }] },
  { type: 'media', src: '26.avif', width: 3440, height: 2052, alt: 'Laptop displaying the blue Datalane website hero' },
  { type: 'pair', images: [{ src: '27-left.avif', width: 1720, height: 1934, alt: 'Datalane icons on a gray grid' }, { src: '27-right.avif', video: '08', width: 1720, height: 1934, alt: 'Datalane message about reaching on-site buyers' }] },
  { type: 'media', src: '28.avif', width: 3440, height: 2360, alt: 'Datalane product interface with account data and campaign controls' },
  { type: 'pair', images: [{ src: '29-left.avif', video: '06', width: 1720, height: 1934, alt: 'Blue linked dot symbol on a pale background' }, { src: '29-right.avif', width: 1720, height: 1934, alt: 'Datalane dot plot within a blue circular pattern' }] },
  { type: 'media', src: '30.avif', width: 3440, height: 2052, alt: 'Datalane poster and printed material over a blue circular pattern' },
  { type: 'media', src: '31.avif', video: '07', width: 3440, height: 1934, alt: 'Datalane research agent and product interface animation' },
  { type: 'media', src: '32.avif', width: 3440, height: 1934, alt: 'Grid of Datalane data visualisations and diagrams' },
  { type: 'media', src: '33.avif', width: 3440, height: 2052, alt: 'Blue Datalane call to action with a white globe' },
  { type: 'media', src: '34.avif', width: 3440, height: 2052, alt: 'Browser view of a Datalane market map and article' },
  { type: 'media', src: '35.avif', width: 3440, height: 384, alt: 'Horizontal strip of pale blue and grey dotted patterns' },
  { type: 'media', src: '36.avif', width: 3440, height: 1934, alt: 'Blue dotted illustration of a telephone, calendar and wallet' },
  { type: 'media', src: '37-v2.avif', width: 3440, height: 2052, alt: 'Datalane message about coordinating precise campaigns on a white background' },
  { type: 'media', src: '38.avif', video: '10', width: 3440, height: 1934, alt: 'Blue Datalane digital poster in a station concourse' },
  { type: 'pair', images: [{ src: '39-left.avif', width: 1720, height: 1936, alt: 'Datalane mobile screen on a desk with stationery' }, { src: '39-right-v2.avif', width: 1720, height: 1934, alt: 'Silver hole punch with blue paper confetti' }] },
  { type: 'media', src: '40.avif', width: 3440, height: 1934, alt: 'Presenter beside a Datalane dotted network diagram' },
  { type: 'text', align: 'center', paragraphs: ['Over 10 months, Klad designed Datalane’s identity and extended it across the product, website, guides, sales materials, videos, AI agent mascot and office. Every part of the design presented in this case study was authored by Klad.'] },
  { type: 'media', src: '41.avif', width: 3440, height: 1934, alt: 'Audience watching a Datalane presentation with a blue Thanks screen' },
] as const

interface MediaProps {
  image: { src: string, width: number, height: number, alt: string, video?: string }
  layout: 'media' | 'pair' | 'grid'
}

function Media({ image, layout }: MediaProps) {
  const { src, width, height, alt, video } = image
  const original = `${datalaneMedia}/${src}`
  const variant = (size: number) => original.replace('.avif', `-${size}.avif`)
  if (video) {
    return (
      <div style={{ aspectRatio: `${width} / ${height}` }}>
        <CaseVideo label={alt} src={`${datalaneMedia}/F%20${video}.mp4`} poster={variant(layout === 'media' ? 1600 : 960)} className="size-full object-cover" />
      </div>
    )
  }

  const widths = layout === 'media' ? [960, 1600, 2400] : [960]
  const srcSet = [...widths.map(size => `${variant(size)} ${size}w`), `${original} ${width}w`].join(', ')
  // Explicit sizes avoid retaining detached lazy images in Chromium.
  const sizes = layout === 'media' ? mediaSizes : layout === 'grid' ? '50vw' : '(min-width: 768px) 50vw, calc(100vw - 20px)'
  // eslint-disable-next-line next/no-img-element
  return <img className="w-full" loading="lazy" decoding="async" src={original} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height} />
}

export function CasePage() {
  return (
    <CaseStudy
      slug="datalane"
      links={{
        'Website': 'https://www.datalane.com/',
        'Behance': 'https://www.behance.net/gallery/258281553/Datalane',
        'Launch video': 'https://www.linkedin.com/posts/davidpattersoncole_today-we-are-launching-datalane-deployed-ugcPost-7528108677816512513-Xbte',
      }}
      summary={{
        Task: 'Datalane had technology for finding and organising local-business data, but no established brand or website. It needed to earn enterprise buyers’ trust and stand apart from Clay’s more playful approach.',
        Solution: 'Klad designed Datalane’s complete brand identity, website and product experience. The system centres on a dot, representing a data point and a business on a map.',
      }}
    >

      {sections.map(section => section.type === 'text'
        ? (
            <SectionText key={section.paragraphs[0]} align={section.align}>
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </SectionText>
          )
        : (
            <SectionMedia key={section.type === 'media' ? section.src : section.images[0].src}>
              {section.type === 'media'
                ? <Media image={section} layout={section.type} />
                : (
                    <div className={section.type === 'grid' ? 'grid grid-cols-2' : 'grid md:grid-cols-2'}>
                      {section.images.map(image => <Media key={image.src} image={image} layout={section.type} />)}
                    </div>
                  )}
            </SectionMedia>
          ))}
    </CaseStudy>
  )
}

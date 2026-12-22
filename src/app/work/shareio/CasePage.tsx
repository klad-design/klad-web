import Image from 'next/image'

import { CaseStudy } from '@/app/work/CaseStudy'
import { mediaSizes, SectionMedia, SectionText } from '@/app/work/sections'
import { CaseVideo } from '@/components/ui/CaseVideo'

export function CasePage() {
  return (
    <CaseStudy
      slug="shareio"
      tags={['Branding', '3D & motion', 'UI/UX']}
      links={{
        Website: 'https://shareio.webflow.io/',
        Behance: 'https://www.behance.net/gallery/224757329/Shareio-Content-Tool',
      }}
      summary={{
        Task: 'Product launch with a strict two-month deadline. No visual assets, no copy and a wide range of use cases to cover. The brand had to feel authentic, creator-first and flexible enough to grow fast.',
        Solution: 'Identity driven by parametrised motion. Expressive typography layered with 3D elements, shaped into a cohesive system across web and product.',
      }}
    >

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/1.avif" alt="Shareio case cover image" width={1720} height={1030} />
      </SectionMedia>

      <SectionText align="right">
        <p>Shareio lets creators sell access to content through the cloud storage they already use. The product centres on ownership, access and payments.</p>
        <p>We designed the identity, 3D assets, website and product interface. Typography, motion and a family of parametric 3D forms connect the brand across those formats.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/21.avif" alt="Three metaphors behind Shareio logo design" width={1720} height={978} />
      </SectionMedia>

      <SectionText title="Sign of three metaphors" align="center">
        <p>Two forms merge in the logo, suggesting sharing and the connection between a creator and their audience. In the app, the shape also recalls a share icon.</p>
        <p>Its coin-like shape refers to the payment side of the product.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/5.avif" alt="Logo design for Shareio originally done by Klad" width={1720} height={385} />
      </SectionMedia>

      <SectionText align="center">
        <p>Three dots, decreasing in size, represent creation, distribution and monetization. We used this sequence in the logo animation.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/27.avif" alt="App icon design and the way it looks on the phone screen" width={1720} height={845} />
      </SectionMedia>

      <SectionText align="left">
        <p>Shareio connects creators to their audiences without hosting a feed. The app handles content access and payments while creators keep their existing storage.</p>
        <p>The logotype uses Averia, a typeface made by averaging the shapes of other fonts. Its irregular outlines gave us the slightly nostalgic character we wanted for the identity.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Shareio typography and the Create more headline" className="w-full aspect-[3840/2494]" src="https://klad.b-cdn.net/shareio/F_08%20font_2.mp4" poster="/images/posters/shareio/1.jpg" />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Twisting blue chrome form" className="w-full aspect-[3840/2082]" src="https://klad.b-cdn.net/shareio/F_09_chrome_11.mp4" poster="/images/posters/shareio/2.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/10.avif" alt="Chromark collection of 3D brand assets" width={1720} height={788} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Rotating turquoise gemstone" className="w-full aspect-[3840/2114]" src="https://klad.b-cdn.net/shareio/F_11%20gems_10.mp4" poster="/images/posters/shareio/3.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/12.avif" alt="Emerald collection of 3D brand assets" width={1720} height={788} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Iridescent liquid form" className="w-full aspect-[3840/2082]" src="https://klad.b-cdn.net/shareio/F_13%20aura_7.mp4" poster="/images/posters/shareio/4.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/14.avif" alt="Luminous collection of 3D brand assets" width={1720} height={788} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/24.avif" alt="First tool for content creators to enable monetization using their existing cloud storage providers." width={1720} height={988} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/19.avif" alt="Branded tote bag design for Shareio" width={1720} height={978} />
      </SectionMedia>

      <SectionText align="center">
        <p>The main flow turns files in existing cloud storage into products. We kept selling, licensing and sharing together, with access and payment settings visible in the same interface.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/20.avif" alt="Layout design for the content banner" width={1720} height={978} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/28.avif" alt="Poster design made by Klad for Shareio" width={1720} height={1089} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Multicolour Quasar light trails" className="w-full aspect-[3840/2574]" src="https://klad.b-cdn.net/shareio/F_18%20quasar_7.mp4" poster="/images/posters/shareio/5.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/37.avif" alt="Hero section web design for Shareio by Klad" width={1720} height={1304} />
      </SectionMedia>

      <SectionText align="right">
        <p>The quasar is the main 3D element in the identity. Its central form and moving particles connect the ideas of ownership, distribution and payment.</p>
        <p>Instead of relying on a static illustration, we designed it as a fully parametric brand artifact that adapts to context. The form changes based on input variables. Color gradients shift depending on user scenarios, animation speed responds to tone, and particle density reflects different content categories. For onboarding it appears calm and open, while product updates bring faster motion and more intensity.</p>
        <p>Custom Blender Python scripts generate the stills and animations. The same form can be used in app headers, backgrounds, editorial images and motion loops.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/39.avif" alt="Shareio content dashboard design" width={1720} height={915} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/38.avif" alt="Shareio content e-commerce design" width={1720} height={1030} />
      </SectionMedia>

      <SectionText align="center">
        <p>The product combines cloud storage, blockchain, DRM, payments and creator dashboards. We organised these features around familiar actions: choose content, set access and pricing, then share a link.</p>
        <p>Blockchain mechanics stay behind those actions. Users can sell and share their work without learning about smart contracts or gas fees.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/30.avif" alt="Shareio UI design" width={1720} height={1049} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/31.avif" alt="Shareio UI mobile design" width={1720} height={1049} />
      </SectionMedia>

      <SectionText align="right">
        <p>Content sharing became the core logic of the entire app. Everything is built around the idea that distributing work should feel as easy as sending a link. At the same time, all essential tools remain accessible, from analytics to subscription management, without breaking the sense of simplicity.</p>
        <p>Magic Links form the backbone of this system. Each link carries built-in parameters like access, pricing, expiration, and DRM, so the UI had to stay clear without exposing technical complexity. We designed a modular link builder that is simple by default and expands when needed, supported by real-time previews and smart presets. Subscriptions are treated as extended Magic Links that renew automatically and adapt to access rules. Links can be shared privately or publicly, include affiliate tracking, and be updated without breaking.</p>
        <p>The monetization UX focused on simplifying a complex set of options without removing control. One-time sales, subscriptions, crypto and fiat pricing, and access settings all sit within a clean, structured flow. Visual hierarchy, modular components, and precise microcopy help advanced features feel like a natural extension of the upload process rather than separate systems.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/22.avif" alt="Brand banner design for Shareio by Klad" width={1720} height={978} />
      </SectionMedia>

      <SectionText align="center">
        <p>Knowing that most creators and their audiences engage on the go, we approached the project with a mobile first mindset. Every element was designed and optimized for smaller screens, from layout to interactions.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/23.avif" alt="Magic link UI design" width={1720} height={1049} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/36.avif" alt="Shareio web UI mobile design for benefits section" width={1720} height={1049} />
      </SectionMedia>

      <SectionText align="center">
        <p>We placed strong focus on performance and reducing load times and refining asset delivery to keep the experience fast. The result is an app that feels as lightweight and focused as the product itself.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Shareio website over animated colour trails" className="w-full aspect-[3840/2272]" src="https://klad.b-cdn.net/shareio/F_34_1.mp4" poster="/images/posters/shareio/6.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/32.avif" alt="Merch design for Shareio by Klad" width={1720} height={1049} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Shareio campaign on an illuminated billboard" className="w-full aspect-[3840/2548]" src="https://klad.b-cdn.net/shareio/F_35%20screen%20mockup_1.mp4" poster="/images/posters/shareio/7.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/shareio/4.avif" alt="Footer design for Shareio by Klad" width={1720} height={697} />
      </SectionMedia>
    </CaseStudy>
  )
}

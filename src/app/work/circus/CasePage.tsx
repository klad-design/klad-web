import Image from 'next/image'

import { CaseStudy } from '@/app/work/CaseStudy'
import { mediaSizes, SectionMedia, SectionText } from '@/app/work/sections'
import { CaseVideo } from '@/components/ui/CaseVideo'

export function CasePage() {
  return (
    <CaseStudy
      slug="circus"
      tags={['Web design', '3D & motion', 'Webflow dev']}
      links={{
        Website: 'https://www.circus-group.com/',
      }}
      summary={{
        Task: 'After rebranding, Circus Group needed a full revamp of their website to match the new visual language of the company.',
        Solution: 'Completely redesigned the client’s existing website, adding a strong product focus with 3D visualisation of the robot and motion design.',
      }}
    >

      <SectionText title="Robotics-centered website" align="center">
        <p>We redesigned Circus’ website around its robotic kitchen, using 3D models and animation to explain the product. The work followed the existing brand system.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Circus robotic kitchen website on a laptop" className="w-full aspect-[1720/1152]" src="https://klad.b-cdn.net/circus/1.mp4" poster="/images/posters/circus/1.jpg" />
      </SectionMedia>

      <SectionText align="right">
        <p>The engineering models and technical schematics supplied by Circus were the basis for our 3D assets. We adapted them for the website while retaining the machine’s construction and internal details.</p>
        <p>Animations show the cleaning cycle, falling droplets and freezing mechanisms. These small details explain what happens inside the kitchen.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Close-up of the robotic kitchen’s cleaning mechanisms" className="w-full aspect-[1720/1062]" src="https://klad.b-cdn.net/circus/2.mp4" poster="/images/posters/circus/2.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/3.avif" alt="Kitchen robots blueprints done by Klad" width={1720} height={660} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Circus robotic kitchen components in 3D" className="w-full aspect-[3440/1860]" src="https://klad.b-cdn.net/circus/3.mp4" poster="/images/posters/circus/3.jpg" />
      </SectionMedia>

      <SectionText align="center">
        <p>The “look inside” interaction reveals the machine’s internal structure as the cursor moves across it.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Interactive cutaway of the robotic kitchen" className="w-full aspect-[3840/2168]" src="https://klad.b-cdn.net/circus/4.mp4" poster="/images/posters/circus/4.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/6.avif" alt="Rethinking food with AI-robotics brand gradient done by Klad" width={1720} height={1071} />
      </SectionMedia>

      <SectionText align="left">
        <p>We also animated the existing gradients, logo and graphic elements, using the same timing and transitions as the 3D sequences.</p>
        <p>Our team designed and built the website in Webflow, including the 3D assets and motion.</p>
        <p>Branding and website copy were provided by Ming Labs.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/7.avif" alt="Mainframe 3D render for Circus Group done by Klad" width={1720} height={1188} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/8.avif" alt="Refrigerator blueprint render" width={1720} height={590} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/9.avif" alt="Roboarm render for Circus Group done by Klad" width={1720} height={820} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/circus/10.avif" alt="Brand gradient Circus Group banner done by Klad" width={1720} height={667} />
      </SectionMedia>
    </CaseStudy>
  )
}

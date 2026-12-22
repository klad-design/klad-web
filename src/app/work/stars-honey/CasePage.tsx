import Image from 'next/image'

import { CaseStudy } from '@/app/work/CaseStudy'
import { mediaSizes, SectionMedia, SectionText } from '@/app/work/sections'
import { CaseVideo } from '@/components/ui/CaseVideo'

export function CasePage() {
  return (
    <CaseStudy
      slug="stars-honey"
      links={{
        Website: 'https://starsandhoney.com/',
        Behance: 'https://www.behance.net/gallery/240620453/StarsHoney-Product-3D',
      }}
      summary={{
        Task: 'Stars+Honey needed product visuals for regular social content, new flavors and seasonal campaigns. The assets had to cover a growing range of bars and packaging.',
        Solution: 'We modelled wrapped bars, unwrapped bars and packaging. Each flavor has its own ingredient renders and animations.',
      }}
    >

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/0.avif" alt="Two Stars+Honey bars brand poster design" width={1720} height={1375} />
      </SectionMedia>

      <SectionText align="right">
        <p>We built a reusable 3D library for Stars+Honey’s collagen bars. New flavors and campaign compositions use the same product models, materials and lighting setups.</p>
        <p>The assets cover social content, retail presentations and materials for partners and investors.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Stars+Honey wordmark reveal" className="w-full aspect-[3840/996]" src="https://klad.b-cdn.net/stars-honey/F_02%20logo%20in.mp4" poster="/images/posters/stars-honey/1.jpg" />
      </SectionMedia>

      <SectionText title="BRANDED AND PACKED" align="center">
        <p>The unwrapped bars show the texture of each filling and coating. Packaging and ingredient compositions distinguish the flavors while keeping the product range consistent.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/1.avif" alt="Raspberry donut bar Stars+Honey brand poster design" width={1720} height={1720} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Animated brackets framing protein bar nutrition facts" className="w-full aspect-[3840/2160]" src="https://klad.b-cdn.net/stars-honey/F_05%20brand%20brackets%202_4.mp4" poster="/images/posters/stars-honey/2.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/2.avif" alt="Branded packaging boxes Stars+Honey in single flavour" width={1720} height={1164} />
      </SectionMedia>

      <SectionText align="center">
        <p>The same models and packaging layouts support the core range, new flavors and holiday editions.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Stars+Honey bar flavours and wrappers" className="w-full aspect-[3840/1644]" src="https://klad.b-cdn.net/stars-honey/F_02%20taste%20range%20ver%2010.mp4" poster="/images/posters/stars-honey/3.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/3.avif" alt="Branded packaging boxes Stars+Honey in multiple flavours" width={1720} height={1164} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Product and lifestyle photo collage" className="w-full aspect-[3840/3774]" src="https://klad.b-cdn.net/stars-honey/F_10%20photo%20bang_3.mp4" poster="/images/posters/stars-honey/4.jpg" />
      </SectionMedia>

      <SectionText align="right">
        <p>Ingredient renders give each flavor a separate set of images and animations for social posts.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/4.avif" alt="Raspberry donut flavour brand poster design for Stars+Honey" width={1720} height={1053} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/5.avif" alt="Logo poster with 3D bar design and packaging overlay" width={1720} height={967} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/6.avif" alt="Art directed shot of coffee and 3D visualised bar for Stars+Honey" width={1720} height={968} />
      </SectionMedia>

      <SectionText title="New ways to create visual stories" align="center">
        <p>The final library includes product renders, packaging, ingredient explosions and compositions for social posts. The team can combine them for new campaigns without rebuilding the assets.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/7.avif" alt="Art directed shot of girl running in the fields with the 3D visualised bar for Stars+Honey" width={1720} height={1013} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Stars+Honey campaign image carousel" className="w-full aspect-[3840/1622]" src="https://klad.b-cdn.net/stars-honey/F_15%20brand%20carousel_3.mp4" poster="/images/posters/stars-honey/5.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/8.avif" alt="Photography done by Stars+Honey" width={1720} height={1053} />
      </SectionMedia>

      <SectionText align="center">
        <p>We combined the new 3D assets with Stars+Honey’s existing photography, keeping useful images in circulation alongside the new work.</p>
      </SectionText>

      <SectionMedia>
        <CaseVideo label="Cookie bar and ingredients side by side" className="w-full aspect-[1920/1280]" src="https://klad.b-cdn.net/stars-honey/F_18%20couple%20scene.mp4" poster="/images/posters/stars-honey/6.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/9.avif" alt="Shot of a woman holding 3D visualised Stars+Honey bar in flavour-matching colour" width={1720} height={931} />
      </SectionMedia>

      <SectionText align="center">
        <p>We presented the bars as everyday snacks. Food textures, ingredient shots and lifestyle photography took priority over the clinical imagery often used for supplements.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/10.avif" alt="Brand shot of a couple sharing Stars+Honey" width={1720} height={966} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Ingredients bursting from a bar on a light background" className="w-full aspect-[1920/1080]" src="https://klad.b-cdn.net/stars-honey/F_21%20ingredient%20explosion%20light.mp4" poster="/images/posters/stars-honey/7.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/11.avif" alt="All flavour 3D visualisations for Stars+Honey done by Klad" width={1720} height={1720} />
      </SectionMedia>

      <SectionText align="left">
        <p>Materials, textures and lighting setups are reusable. New product variations can be made from the existing library.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/12.avif" alt="Cherry chocolate waffle cone 3D flavour visualisation" width={1720} height={1145} />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/13.avif" alt="Brand photography to support new cherry flavour launch" width={1720} height={853} />
      </SectionMedia>

      <SectionText align="center">
        <p>Holiday flavors use brighter colors and stronger ingredient compositions. They share the same packaging and product models as the core range.</p>
      </SectionText>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/14.avif" alt="Gingerbread cookie 3D flavour visualisation and brand packaging for Stars+Honey" width={1720} height={1092} />
      </SectionMedia>

      <SectionMedia>
        <CaseVideo label="Ingredients bursting from a bar on a dark background" className="w-full aspect-[1920/1080]" src="https://klad.b-cdn.net/stars-honey/F_27%20ingredient%20explosion%20dark.mp4" poster="/images/posters/stars-honey/8.jpg" />
      </SectionMedia>

      <SectionMedia>
        <Image sizes={mediaSizes} className="w-full" src="/images/stars-honey/15.avif" alt="Burst of Christmas flavours 3D shot" width={1720} height={966} />
      </SectionMedia>
    </CaseStudy>
  )
}

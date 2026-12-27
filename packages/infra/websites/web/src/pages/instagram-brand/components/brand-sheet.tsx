import type { InstagramBrandSheet } from '@/api/models/instagram'
import { Section } from '@/pages/instagram/components/section'
import { BrandOutsideFacts } from '@/pages/instagram-brand/components/brand-outside-facts'
import { BrandPostList } from '@/pages/instagram-brand/components/brand-post-list'
import { BrandShortcuts } from '@/pages/instagram-brand/components/brand-shortcuts'
import { BrandSummary } from '@/pages/instagram-brand/components/brand-summary'
import { BrandUnmeasuredList } from '@/pages/instagram-brand/components/brand-unmeasured-list'
import {
  describeMentioningCount,
  describeOwnPostsCount,
  NO_MENTIONING_POSTS,
} from '@/pages/instagram-brand/utils/brand-sheet-labels'
import { BRAND_SHEET_SECTIONS } from '@/pages/instagram-brand/utils/brand-sheet-sections'

export function BrandSheet({ sheet }: { sheet: InstagramBrandSheet }) {
  const { name } = sheet.competitor

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <BrandShortcuts />
      <Section id={BRAND_SHEET_SECTIONS.summary.id} title={`${name} no Instagram`}>
        <BrandSummary sheet={sheet} />
      </Section>
      <Section
        id={BRAND_SHEET_SECTIONS.ownPosts.id}
        title="Posts da conta"
        note={describeOwnPostsCount(sheet.posts.own.length)}
      >
        <BrandPostList posts={sheet.posts.own} emptyText="0 posts gravados" />
      </Section>
      <Section
        id={BRAND_SHEET_SECTIONS.mentioning.id}
        title={`Outras contas que citam a ${name}`}
        note={describeMentioningCount(sheet.posts.mentioning.length)}
      >
        <BrandPostList posts={sheet.posts.mentioning} emptyText={NO_MENTIONING_POSTS} />
      </Section>
      <Section id={BRAND_SHEET_SECTIONS.outside.id} title="Fora do Instagram">
        <BrandOutsideFacts facts={sheet.outside} />
      </Section>
      <Section id={BRAND_SHEET_SECTIONS.unmeasured.id} title="O que ainda não foi medido">
        <BrandUnmeasuredList sheet={sheet} />
      </Section>
    </div>
  )
}

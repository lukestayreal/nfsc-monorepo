import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import {
  defineArrayMember,
  defineField,
  defineType,
  SlugValidationContext,
} from 'sanity'

// Create the function
// This checks that there are no other documents
// With this published or draft _id
// Or this schema type
// With the same slug and language
async function isUniqueOtherThanLanguage(
  slug: string,
  context: SlugValidationContext,
) {
  const { document, getClient } = context
  if (!document?.language) {
    return true
  }
  const client = getClient({ apiVersion: '2025-02-19' })
  const id = document._id.replace(/^drafts\./, '')
  const params = {
    draft: `drafts.${id}`,
    published: id,
    language: document.language,
    slug,
  }
  const query = `!defined(*[
    !(_id in [$draft, $published]) &&
    slug.current == $slug &&
    language == $language
  ][0]._id)`
  const result = await client.fetch(query, params)
  return result
}

export const postType = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        source: 'title',
        isUnique: isUniqueOtherThanLanguage,
      },
    }),
    defineField({
      name: 'language',
      type: 'string',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'author',
      type: 'reference',
      to: { type: 'author' },
    }),
    defineField({
      name: 'mainImage',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        },
      ],
    }),
    defineField({
      name: 'categories',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: { type: 'category' } })],
    }),
    defineField({
      name: 'happenedAt',
      type: 'datetime',
    }),
    defineField({
      name: 'happenedAtPrecision',
      type: 'datetimePrecision',
      description:
        'How precisely the date in "Published at" is known. "Time" shows the hour:minute and needs a time zone.',
      validation: (rule) =>
        rule.custom((value, context) =>
          value === 'time' && !context.document?.timeZone
            ? 'Pick a time zone: a time without one would show in UTC. 选“时刻”必须同时选时区。'
            : true,
        ),
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
    }),
    defineField({
      name: 'timeZone',
      title: 'Time zone',
      description:
        'Local time the event is told in. Sets the shown date; with precision "Time" the hour:minute is shown too.',
      type: 'string',
      options: {
        list: [
          { title: 'New York 纽约时间', value: 'newYork' },
          { title: 'Beijing 北京时间', value: 'beijing' },
          { title: 'Taiwan 台湾时间', value: 'taipei' },
          { title: 'Hong Kong 香港时间', value: 'hongKong' },
        ],
      },
    }),
    defineField({
      name: 'city',
      title: 'City',
      description: 'Where the event happened. Independent of the time zone.',
      type: 'string',
      options: {
        list: [
          { title: 'New York 纽约', value: 'newYork' },
          { title: 'Washington 华盛顿', value: 'washington' },
          { title: 'Beijing 北京', value: 'beijing' },
          { title: 'Taipei 台北', value: 'taipei' },
          { title: 'Hong Kong 香港', value: 'hongKong' },
        ],
      },
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'markdown',
    }),
    defineField({
      name: 'supportingSources',
      title: 'Supporting sources',
      description:
        'Related sites that back up this post. Shown under the body as supporting evidence.',
      type: 'array',
      of: [
        defineArrayMember({ type: 'reference', to: { type: 'relatedSite' } }),
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'newsCoverage',
      title: 'News coverage 新闻报道',
      description:
        'Outside news reports of this event, cited as evidence. Same list in every language: use "Sync" to copy it.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'newsArticle',
          fields: [
            defineField({
              name: 'outlet',
              title: 'Outlet 媒体',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'title',
              title: 'Headline 标题',
              description: 'As published, in its original language.',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              type: 'url',
              validation: (rule) =>
                rule.required().uri({ scheme: ['https', 'http'] }),
            }),
            defineField({
              name: 'publishedAt',
              title: 'Published on 发布日期',
              type: 'date',
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'outlet' } },
        }),
      ],
    }),
    defineField({
      name: 'isFeatured',
      title: 'Is Featured',
      type: 'boolean',
      description: 'Toggle to Featured on or off',
      initialValue: false,
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
      isFeatured: 'isFeatured',
    },
    prepare(selection) {
      const { author, isFeatured } = selection
      return {
        ...selection,
        subtitle: author && `${isFeatured ? 'Featured | ' : ''} By ${author}`,
      }
    },
  },
})

import { LinkIcon } from '@sanity/icons/Link'
import { defineArrayMember, defineField, defineType } from 'sanity'

/** Topics a related site is listed under; labels live in the web app's messages. */
export const RELATED_SITE_TOPICS = [
  { title: 'Virus origin', value: 'virusOrigin' },
  { title: 'Vaccine safety', value: 'vaccine' },
  { title: 'News', value: 'news' },
  { title: 'Other', value: 'other' },
]

/**
 * An external site (a foundation, a doctor's own site, a news outlet) listed
 * under "Related sites" on the About page. Several doctors can be attached to
 * one site, and one doctor can appear on several sites.
 */
export const relatedSiteType = defineType({
  name: 'relatedSite',
  title: 'Related site',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'url',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['https', 'http'] }),
    }),
    defineField({
      name: 'kind',
      type: 'string',
      options: {
        list: [
          { title: 'Organization / foundation', value: 'organization' },
          { title: 'Personal site', value: 'person' },
          { title: 'News outlet', value: 'news' },
        ],
        layout: 'radio',
      },
      initialValue: 'organization',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'topics',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: RELATED_SITE_TOPICS, layout: 'grid' },
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'people',
      title: 'People',
      description: 'Doctors or experts behind the site, e.g. its founder.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'relatedPerson',
          fields: [
            defineField({
              name: 'name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'role',
              description:
                'Short title per language, e.g. "Cardiologist, founder".',
              type: 'internationalizedArrayString',
            }),
          ],
          preview: { select: { title: 'name' } },
        }),
      ],
    }),
    defineField({
      name: 'description',
      description:
        'One line per language. Attribute claims to the site ("X says…"), do not state them as fact.',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'order',
      description: 'Lower numbers are listed first.',
      type: 'number',
      initialValue: 100,
    }),
    defineField({
      name: 'editorNote',
      title: 'Editor note',
      description:
        'Internal only, never shown on the site: what is safe to cite from this source and what to avoid.',
      type: 'text',
      rows: 3,
    }),
  ],
  orderings: [
    {
      title: 'Display order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'name', subtitle: 'url', person: 'people.0.name' },
    prepare: ({ title, subtitle, person }) => ({
      title,
      subtitle: person ? `${person} · ${subtitle}` : subtitle,
    }),
  },
})

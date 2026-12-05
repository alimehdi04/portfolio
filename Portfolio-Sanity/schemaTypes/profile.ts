import {defineArrayMember, defineField, defineType} from 'sanity'

const profile = defineType({
  name: 'profile',
  title: 'Profile',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'array',
      of: [defineArrayMember({type: 'text', rows: 3})],
      description: 'Short paragraphs for the About page. Plain words, no buzzwords.',
    }),
    defineField({
      name: 'offTheClock',
      title: 'Off the clock',
      type: 'array',
      of: [defineArrayMember({type: 'text', rows: 3})],
      description: 'One or two short paragraphs about life outside code. Shown at the end of About; hidden when empty.',
    }),
    defineField({
      name: 'experience',
      title: 'Experience',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            {name: 'company', type: 'string', title: 'Company'},
            {name: 'role', type: 'string', title: 'Role'},
            {name: 'location', type: 'string', title: 'Location', description: 'e.g. Remote, Hybrid'},
            {name: 'startDate', type: 'date', title: 'Start Date'},
            {
              name: 'endDate',
              title: 'End Date',
              type: 'object',
              fields: [
                {name: 'isPresent', title: 'Currently Working Here', type: 'boolean'},
                {
                  name: 'date',
                  title: 'End Date',
                  type: 'date',
                  hidden: ({parent}) => parent?.isPresent,
                },
              ],
            },
            {
              name: 'highlights',
              type: 'array',
              title: 'Highlights',
              of: [{type: 'string'}],
              description: 'One line each. Lead with what you built and a real number.',
            },
            {
              name: 'description',
              type: 'text',
              title: 'Description (old)',
              description: 'Only shown when there are no highlights.',
            },
          ],
          preview: {select: {title: 'company', subtitle: 'role'}},
        }),
      ],
    }),
    defineField({
      name: 'education',
      title: 'Education',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            {name: 'degree', type: 'string', title: 'Degree'},
            {name: 'school', type: 'string', title: 'School'},
            {name: 'location', type: 'string', title: 'Location'},
            {name: 'graduation', type: 'string', title: 'Graduation', description: 'e.g. May 2027'},
          ],
          preview: {select: {title: 'degree', subtitle: 'school'}},
        }),
      ],
    }),
    defineField({
      name: 'skills',
      title: 'Skills',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'achievements',
      title: 'Achievements',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            {name: 'text', type: 'string', title: 'Text'},
            {name: 'href', type: 'url', title: 'Link (optional)'},
          ],
          preview: {select: {title: 'text'}},
        }),
      ],
    }),
  ],
})

export default profile

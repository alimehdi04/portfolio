import {defineField, defineType} from 'sanity'

const project = defineType({
    name: 'project',
    title: 'Project',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
          }),
          defineField({
            name: 'slug',
            type: 'slug',
            title: 'Slug',
            options: {
              source: 'title'
            }
          }),
          defineField({
            name: 'summary',
            title: 'Summary',
            type: 'text',
            rows: 2,
            description: 'One or two plain sentences: what it does and how. Shown on the home page.',
          }),
          defineField({
            name: 'result',
            title: 'Result',
            type: 'string',
            description: 'One line with a real number or real outcome. Required for featured projects.',
            validation: (rule) =>
              rule.custom((value, context) =>
                context.document?.featured && !value
                  ? 'Featured projects need a result line'
                  : true,
              ),
          }),
          defineField({
            name: 'decision',
            title: 'Decision',
            type: 'text',
            rows: 2,
            description: 'A choice you made, what you gave up, and why. Leave empty until written.',
          }),
          defineField({
            name: 'stack',
            title: 'Stack',
            type: 'array',
            of: [{type: 'string'}],
            options: {layout: 'tags'},
          }),
          defineField({
            name: 'featured',
            title: 'Show on home page',
            type: 'boolean',
            initialValue: false,
          }),
          defineField({
            name: 'order',
            title: 'Home page order',
            type: 'number',
            description: 'Lower numbers show first.',
          }),
          defineField({
            name: 'description',
            type: 'array',
            title: 'Description',
            of: [{ type: 'block' }]
          }),
          defineField({
            name: 'image',
            type: 'image',
            title: 'Project Image'
          }),
          defineField({
            name: 'projectLink',
            title: 'Project Link',
            type: 'url'
          }),
          defineField({
            name: 'githubLink', 
            title: 'Github Link',
            type: 'url'
          }),
          defineField({
            name: 'createdAt',
            title: 'Created At',
            type: 'datetime'
          })
    ],
})

export default project
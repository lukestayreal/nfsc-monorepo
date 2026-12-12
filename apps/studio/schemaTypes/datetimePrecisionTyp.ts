import { defineType } from 'sanity'

export const DatetimePrecision = [
  { title: 'Year', value: 'year' },
  { title: 'Month', value: 'month' },
  { title: 'Date', value: 'date' },
  { title: 'Time (show hour:minute)', value: 'time' },
]

export const DatetimePrecisionType = defineType({
  name: 'datetimePrecision',
  title: 'Datetime Precision',
  type: 'string',
  options: {
    list: DatetimePrecision.map(({ title, value }) => ({ title, value })),
    layout: 'radio',
  },
})

import { expect, test } from 'vitest'
import { images } from '.'
import { problems } from './png'

test.each([...images])('every label on the %s card reads whole', (_, image) => {
  expect(problems(image)).toEqual([])
})

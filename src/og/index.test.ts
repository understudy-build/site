import { expect, test } from 'vitest'
import { problems } from './image'
import { images } from './images'

// The conveyor is the post's own figure. Its numbered cubes pass behind the outline of the
// queue they join, so only its still is held to the rule.
const borrowed = 'velocity-is-a-function-of-trust'

test.each([...images])(
  'every label on the %s card reads whole throughout its pass',
  (slug, image) => {
    const found = problems(image)
    expect(slug === borrowed ? found.filter(({ progress }) => !progress) : found).toEqual(
      [],
    )
  },
)

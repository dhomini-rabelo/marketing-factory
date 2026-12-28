import { describe, expect, it } from 'vitest'
import { groupByColumn } from './source-rows'

describe('groupByColumn', () => {
  it('leaves out the rows with a null key', () => {
    const groups = groupByColumn([{ video_id: null }, { video_id: 'video-1' }], 'video_id')

    expect([...groups.keys()]).toEqual(['video-1'])
  })

  it('refuses rows without the key column', () => {
    expect(() => groupByColumn([{ id: 'video-1' }], 'video_id')).toThrow('video_id')
  })
})

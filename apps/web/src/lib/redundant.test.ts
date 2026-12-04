import { describe, expect, it } from 'vitest'
import { repeatsTitle } from './redundant'

describe('repeatsTitle', () => {
  it('treats empty text as redundant', () => {
    expect(repeatsTitle('标题', '')).toBe(true)
    expect(repeatsTitle('标题', null)).toBe(true)
  })
  it('ignores punctuation and whitespace', () => {
    expect(
      repeatsTitle(
        '郭文贵先生因支持89•64学生运动，被中共抓捕',
        '郭文贵先生因支持89•64学生运动，被中共抓捕。',
      ),
    ).toBe(true)
    expect(repeatsTitle('Hello world', 'Hello, world!')).toBe(true)
  })
  it('allows a short date prefix', () => {
    expect(
      repeatsTitle(
        '吴征打电话威胁郭文贵先生，抓捕全部家人',
        '2015年1月10日，吴征打电话威胁郭文贵先生，抓捕全部家人',
      ),
    ).toBe(true)
  })
  it('keeps text that adds real information', () => {
    expect(
      repeatsTitle('短标题', '短标题。后面还有很多新的信息，读者需要知道的具体细节和背景。'),
    ).toBe(false)
    expect(repeatsTitle('标题', '完全不同的摘要')).toBe(false)
  })
})

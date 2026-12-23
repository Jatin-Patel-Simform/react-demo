import { AxiosError, type AxiosResponse } from 'axios'
import { getErrorMessage, getFieldErrors } from './errors'

function apiError(status: number, data: unknown) {
  return new AxiosError('failed', 'ERR', undefined, undefined, { status, data } as AxiosResponse)
}

describe('getErrorMessage', () => {
  it('prefers the server detail message', () => {
    expect(getErrorMessage(apiError(409, { detail: 'Email already exists.' }))).toBe('Email already exists.')
  })

  it('reports an unreachable server when there is no response', () => {
    expect(getErrorMessage(new AxiosError('Network Error'))).toMatch(/cannot reach the server/i)
  })

  it('falls back to a session-expired message on a bare 401', () => {
    expect(getErrorMessage(apiError(401, null))).toMatch(/session has expired/i)
  })

  it('hides unknown error details', () => {
    expect(getErrorMessage(new Error('secret stack info'))).toBe('Something went wrong. Please try again.')
  })
})

describe('getFieldErrors', () => {
  it('maps ASP.NET validation keys to camelCase field names', () => {
    const err = apiError(400, { errors: { Name: ['Name is required.'], Email: ['Bad email.'] } })
    expect(getFieldErrors(err)).toEqual({ name: 'Name is required.', email: 'Bad email.' })
  })
})

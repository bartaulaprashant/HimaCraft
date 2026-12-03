import axios from 'axios'

export interface ApiValidationError {
  field: string
  message: string
}

interface ApiErrorResponse {
  message?: string
  code?: string
  errors?: ApiValidationError[]
}

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly errors?: ApiValidationError[]

  constructor(
    message: string,
    status: number,
    code?: string,
    errors?: ApiValidationError[],
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response

    return new ApiError(
      response?.data?.message || error.message || 'Something went wrong',
      response?.status ?? 0,
      response?.data?.code,
      response?.data?.errors,
    )
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0)
  }

  return new ApiError('An unexpected error occurred', 0)
}

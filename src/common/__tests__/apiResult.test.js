import { describe, expect, it } from 'vitest';
import { toResult, toResultError } from '../apiResult';

describe('toResult', () => {
  it('unwraps the success envelope', () => {
    const result = toResult({
      status: 200,
      data: { success: true, data: [{ id: 1 }], status: 200, errorCode: null, errorMessage: null },
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual([{ id: 1 }]);
  });

  it('passes a raw string body through for the login URL', () => {
    const result = toResult({
      status: 200,
      data: 'https://accounts.haravan.com/identity/connect/authorize',
    });

    expect(result.success).toBe(true);
    expect(result.data).toBe('https://accounts.haravan.com/identity/connect/authorize');
  });

  it('keeps null data when the body is empty', () => {
    expect(toResult({ status: 204, data: '' }).data).toBe('');
    expect(toResult({ status: 200, data: null }).data).toBeNull();
  });
});

describe('toResultError', () => {
  it('maps worker { statusCode, message, error } errors and 401/402/5xx fallbacks cleanly', () => {
    expect(
      toResultError({
        response: { status: 400, data: { statusCode: 400, message: 'Dữ liệu lỗi', error: 'Bad Request' } },
      })
    ).toEqual({
      success: false,
      status: 400,
      data: null,
      errorCode: 'Bad Request',
      errorMessage: 'Dữ liệu lỗi',
    });

    expect(toResultError({ response: { status: 401, data: {} } }).errorMessage).toContain('Phiên đăng nhập');
    expect(toResultError({ response: { status: 402, data: {} } }).errorMessage).toContain('dùng thử');
    expect(toResultError({ response: { status: 503, data: {} } }).errorMessage).toContain('tạm thời không khả dụng');
    expect(toResultError({ message: 'Network Error' })).toMatchObject({ status: 0 });
  });
});

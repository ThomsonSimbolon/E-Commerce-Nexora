import { Response } from 'express';

interface ApiResponseOptions {
  success: boolean;
  message: string;
  data?: any;
  meta?: any;
}

export const sendResponse = (
  res: Response,
  statusCode: number,
  options: ApiResponseOptions
): void => {
  res.status(statusCode).json({
    success: options.success,
    message: options.message,
    ...(options.data !== undefined && { data: options.data }),
    ...(options.meta !== undefined && { meta: options.meta }),
  });
};

export const sendSuccess = (res: Response, data: any, message = 'Success', statusCode = 200): void => {
  sendResponse(res, statusCode, { success: true, message, data });
};

export const sendPaginated = (
  res: Response,
  data: any[],
  total: number,
  page: number,
  limit: number,
  message = 'Success'
): void => {
  sendResponse(res, 200, {
    success: true,
    message,
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
};

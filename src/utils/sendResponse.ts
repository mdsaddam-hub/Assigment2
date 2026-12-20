import type { Response } from "express";

type tResponse<t> ={
    statuscode: number;
    success: boolean;
    message: string;
    data?: t;
    error?: any;
}

const sendResponse = <t> (res: Response, data: tResponse<t>) => {
      res.status(data.statuscode).json({
      success: data.success,
      message: data.message,
      data: data.data,
      error: data.error,
    });

};

export default sendResponse;
import { LogFilter } from "../database/logService.js";
import type { Request } from "../request.js";
import { Response } from "../response.js";
import * as validation from "@webspejd/core/validation.js";
import { Context } from "@webspejd/server/context.js";

export const getLogs = async (context: Context, request: Request): Promise<Response> => {
    const params = validation.parseUrlParams(LogFilter, request.url);
    const logs = context.log.queryLogs(params);
    return Response.ok(JSON.stringify(logs))
        .setHeader("Content-Type", "application/json");
};

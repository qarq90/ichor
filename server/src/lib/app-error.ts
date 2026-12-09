/** An error a service throws on purpose; the error handler turns it into a response (CLAUDE.md §6). */
export class AppError extends Error {
    constructor(
        readonly statusCode: number,
        readonly code: string,
        message: string,
        readonly details?: unknown,
    ) {
        super(message);
        this.name = "AppError";
    }
}

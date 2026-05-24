import { AppError } from "@errors/AppError";

export class UnprocessableEntityError extends AppError {
    constructor(message: string) {
        super(message, 422);
        this.name = "UnprocessableEntityError";
    }
}

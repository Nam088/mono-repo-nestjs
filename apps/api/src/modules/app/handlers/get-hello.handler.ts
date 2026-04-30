import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { GetHelloQuery } from '../queries/get-hello.query';

@QueryHandler(GetHelloQuery)
export class GetHelloHandler implements IQueryHandler<GetHelloQuery, string> {
    async execute(): Promise<string> {
        return Promise.resolve('Hello World!');
    }
}

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const req: Express.Request = ctx.switchToHttp().getRequest();
    const user = (req.user || req.session['user'] || undefined)
    if (data) {
      return user[data];
    }
    return user;
  },
);
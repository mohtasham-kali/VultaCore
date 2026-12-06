import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Request } from 'express';
import { SecurityService } from './security.service';

@Injectable()
export class AuthFailureInterceptor implements NestInterceptor {
  constructor(private readonly securityService: SecurityService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest<Request>();
    return next.handle().pipe(
      catchError((err) => {
        if (err instanceof HttpException) {
          const status = err.getStatus();
          if (status === 401 || status === 403) {
            const ip = this.securityService.getClientIp(req);
            this.securityService.recordAuthFailure(
              ip,
              req.originalUrl || req.url,
              status,
            );
          }
        }
        return throwError(() => err);
      }),
    );
  }
}


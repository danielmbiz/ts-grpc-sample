import { Controller } from '@nestjs/common';
import { GrpcStreamMethod } from '@nestjs/microservices';
import { Observable, Subject } from 'rxjs';
import { CHAT_SERVICE_NAME } from '../common/grpc.options';
import { ChatMessage } from '../common/interfaces/chat.interface';

@Controller()
export class ChatController {
  @GrpcStreamMethod(CHAT_SERVICE_NAME, 'Chat')
  chat(messages$: Observable<ChatMessage>): Observable<ChatMessage> {
    const replies$ = new Subject<ChatMessage>();

    messages$.subscribe({
      next: (message) => {
        console.log(
          `[Server Chat] Received from ${message.sender}: ${message.text}`,
        );
        replies$.next({
          sender: 'Server',
          text: `Ack (${message.sender}): ${message.text}`,
          timestamp: new Date().toISOString(),
        });
      },
      error: (err) => replies$.error(err),
      complete: () => {
        replies$.next({
          sender: 'Server',
          text: 'Stream closed. Goodbye!',
          timestamp: new Date().toISOString(),
        });
        replies$.complete();
      },
    });

    return replies$.asObservable();
  }
}

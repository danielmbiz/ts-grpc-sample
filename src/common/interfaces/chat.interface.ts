import { Observable } from 'rxjs';

export interface ChatMessage {
  sender: string;
  text: string;
  timestamp: string;
}

export interface ChatServiceClient {
  chat(messages: Observable<ChatMessage>): Observable<ChatMessage>;
}

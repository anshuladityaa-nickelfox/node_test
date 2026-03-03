// Rule 39: Event class must have a constructor that accepts the payload
export class NotificationEvent {
  constructor(public readonly payload: { notification: any; senderId: string; sendEmail: boolean }) {}
}

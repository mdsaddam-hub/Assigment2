export interface IEvent {
  title        : string;
  description  : string;
  category     : string;
  date         : string;
  location     : string;
  total_seats  : number;
  price        : number;
}

export interface ICreateEventPayload extends IEvent {
  organizer_id: number;
};
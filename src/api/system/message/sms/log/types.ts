export interface MessageSmsLogQuery extends PageQuery {
  templateName?: string;
  configName?: string;
  phone: string;
}

export interface MessageSmsLogVO extends BaseEntity {
  id: number;
  phone: string;
  templateName: string;
  configName: string;
  receiveMsg: string;
  params: string;
  sendStatus: number;
}

export interface MessageMailLogQuery extends PageQuery {
  templateName?: string;
  configName?: string;
  phone: string;
}

export interface MessageMailLogVO extends BaseEntity {
  id: number;
  phone: string;
  templateName: string;
  configName: string;
  receiveMsg: string;
  params: string;
  sendStatus: number;
}

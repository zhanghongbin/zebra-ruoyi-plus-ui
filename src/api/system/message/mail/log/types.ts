export interface MessageMailLogQuery extends PageQuery {
  templateName?: string;
  mail?: string;
}

export interface MessageMailLogVO extends BaseEntity {
  id: number;
  mail: string;
  templateName: string;
  title: string;
  content: string;
  receiveMail: string;
  sendStatus: number;
}

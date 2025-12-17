export interface MessageMailTemplateQuery extends PageQuery {
  code: string;
  name: string;
  mail: string;
  status: number;
}

export interface MessageMailTemplateVO extends BaseEntity {
  id: number;
  configId: number;
  code: string;
  name: string;
  title: string;
  content: string;
  status: number;
  params: string[];
}

export interface MessageMailTemplateForm extends BaseEntity {
  id: number;
  configId: number;
  code: string;
  name: string;
  title: string;
  content: string;
  status: number;
}

export interface MessageMailSendForm {
  templateCode: string;
  receiveMail: string;
  templateContentParam: Map<string, object>;
}

export interface MessageSmsTemplateQuery extends PageQuery {
  name: string;
  code: string;
  templateId: string;
  configId: number;
}

export interface MessageSmsTemplateVO extends BaseEntity {
  id: number;
  configId: number;
  code: string;
  name: string;
  content: string;
  templateId: string;
  status: number;
  params: string[];
}

export interface MessageSmsTemplateForm extends BaseEntity {
  id: number;
  configId: number;
  code: string;
  name: string;
  content: string;
  templateId: string;
  status: number;
}

export interface MessageSmsSendForm {
  templateCode: string;
  phone: string;
  templateContentParam: Map<string, object>;
}

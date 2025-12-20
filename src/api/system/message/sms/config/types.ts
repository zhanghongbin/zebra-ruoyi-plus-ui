/**
 * 用户查询对象类型
 */
export interface MessageSmsConfigQuery extends PageQuery {
  name?: string;
  supplier?: string;
}

export interface MessageSmsConfigVO extends BaseEntity {
  id: number;
  name: string;
  supplier: string;
  accessKey: string;
  secretKey: string;
  signature: string;
  weight: number;
  retryInterval: number;
  maxRetries: number;
  maximum: number;
  supplierConfig: string;
}

export interface MessageSmsConfigForm extends BaseEntity {
  id: number;
  name: string;
  supplier: string;
  accessKey: string;
  secretKey: string;
  signature: string;
  weight: number;
  retryInterval: number;
  maxRetries: number;
  maximum: number;
  supplierConfig: string;
}

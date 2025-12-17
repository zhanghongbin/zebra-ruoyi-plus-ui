/**
 * 用户查询对象类型
 */
export interface MessageMailConfigQuery extends PageQuery {
  username?: string;
  mail?: string;
}

/**
 * 用户返回对象
 */
export interface MessageMailConfigVO extends BaseEntity {
  id: number;
  mail: string;
  username: string;
  password: string;
  email: string;
  smtpHost: string;
  smtpPort: string;
  authEnabled: string;
  sslEnabled: string;
  retryInterval: number;
  maxRetries: number;
}

export interface MessageMailConfigForm extends BaseEntity {
  id: number;
  mail: string;
  username: string;
  password: string;
  email: string;
  smtpHost: string;
  smtpPort: string;
  authEnabled: string;
  sslEnabled: string;
  retryInterval: number;
  maxRetries: number;
}

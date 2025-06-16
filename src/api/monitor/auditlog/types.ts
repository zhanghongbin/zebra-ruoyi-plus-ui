export interface AuditLogVO {
  id:  string;
  title: string;
  tableName: string;
  type: number;
  changeData: string;
  createTime: string;
}

export interface AuditLogQuery extends PageQuery {
  logId: string;
  sort: string;
  order: string;
}
